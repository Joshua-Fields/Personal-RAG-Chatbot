from __future__ import annotations
import os, io, json
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from starlette.responses import JSONResponse
from starlette.status import HTTP_400_BAD_REQUEST

from src.config import get_settings
from src.parsers import extract_any
from src.vectorstore import (
    load_or_create_store, persist_store, chunk_text, sha16, S, PICKLE_PATH, MANIFEST_PATH
)
from src.ranking import rerank
from src.rag import generate_answer
from src.tts import router as tts_router

app = FastAPI(title="Personal Knowledge RAG (FastAPI)")

# CORS (dev)
origins = [o.strip() for o in S.CORS_ORIGINS.split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins != ["*"] else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"ok": True, "ollama": S.OLLAMA_BASE_URL}

def _load_manifest():
    if os.path.exists(MANIFEST_PATH):
        try:
            with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {"content_shas": []}

def _save_manifest(manifest):
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

@app.post("/clear")
def clear_index():
    removed = []
    for p in [PICKLE_PATH, MANIFEST_PATH]:
        if os.path.exists(p):
            os.remove(p); removed.append(os.path.basename(p))
    return {"cleared": removed}

@app.post("/ingest")
async def ingest(files: List[UploadFile] = File(...), force_clear: Optional[bool] = Form(False)):
    if force_clear:
        clear_index()

    vs = load_or_create_store()
    manifest = _load_manifest()
    seen = set(manifest.get("content_shas", []))

    added = skipped = 0
    for uf in files:
        # size guard (streaming frameworks can add better guards if needed)
        contents = await uf.read()
        if (len(contents) / (1024*1024)) > S.MAX_UPLOAD_MB:
            return JSONResponse({"error": f"{uf.filename} exceeds {S.MAX_UPLOAD_MB}MB"}, status_code=HTTP_400_BAD_REQUEST)

        # write to temp path for parsers
        tmp = os.path.join(S.DATA_DIR, f"tmp_{uf.filename}")
        with open(tmp, "wb") as f:
            f.write(contents)

        try:
            pieces = extract_any(tmp)
            for block_text, meta in pieces:
                chunks = chunk_text(block_text)
                texts, metas = [], []
                for i, c in enumerate(chunks):
                    h = sha16(c)
                    if h in seen:
                        skipped += 1
                        continue
                    seen.add(h)
                    texts.append(c)
                    metas.append({
                        "source": uf.filename,
                        "page": meta.get("page"),
                        "chunk_id": i,
                        "content_sha": h,
                    })
                if texts:
                    vs.add_texts(texts, metadatas=metas)
                    added += len(texts)
        finally:
            try: os.remove(tmp)
            except FileNotFoundError: pass

    persist_store(vs)
    manifest["content_shas"] = sorted(seen)
    _save_manifest(manifest)
    return {"added": added, "skipped": skipped, "files": len(files)}

class QueryIn(BaseModel):
    query: str
    k: int = 12
    top_n: int = 5

app.include_router(tts_router)

@app.post("/query")
def query(body: QueryIn):
    vs = load_or_create_store()
    retriever = vs.as_retriever(search_kwargs={"k": body.k})
    candidates = retriever.invoke(body.query)  # modern API
    top_docs = rerank(body.query, candidates, top_n=body.top_n)
    answer = generate_answer(body.query, top_docs)
    citations = []
    for d in top_docs:
        m = d.metadata or {}
        citations.append({"source": m.get("source"), "page": m.get("page"), "chunk_id": m.get("chunk_id")})
    return {"answer": answer, "citations": citations}
