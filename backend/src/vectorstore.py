from __future__ import annotations
import os, pickle, hashlib
from typing import List, Dict, Any
from langchain_community.embeddings import OllamaEmbeddings
from langchain_community.vectorstores import InMemoryVectorStore
from langchain_text_splitters import RecursiveCharacterTextSplitter
from .config import get_settings

S = get_settings()
PICKLE_PATH = os.path.join(S.DATA_DIR, f"{S.INDEX_NAME}.pkl")
MANIFEST_PATH = os.path.join(S.DATA_DIR, f"{S.INDEX_NAME}_manifest.json")

def get_embeddings():
    return OllamaEmbeddings(model=S.OLLAMA_EMBED_MODEL, base_url=S.OLLAMA_BASE_URL)

def _new_store():
    return InMemoryVectorStore(embedding=get_embeddings())

def load_or_create_store() -> InMemoryVectorStore:
    if os.path.exists(PICKLE_PATH):
        with open(PICKLE_PATH, "rb") as f:
            return pickle.load(f)
    return _new_store()

def persist_store(vs: InMemoryVectorStore):
    with open(PICKLE_PATH, "wb") as f:
        pickle.dump(vs, f)

def chunk_text(text: str, chunk_size=950, chunk_overlap=180) -> List[str]:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size, chunk_overlap=chunk_overlap,
        separators=["\n## ", "\n#", "\n\n", "\n", " "], add_start_index=True
    )
    return [d.page_content for d in splitter.create_documents([text])]

def sha16(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()[:16]
