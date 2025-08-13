from __future__ import annotations
from typing import Dict, Any, List
from langchain_community.chat_models import ChatOllama
from langchain.schema import Document
from .config import get_settings
from .vectorstore import load_or_create_store

S = get_settings()

SYS = (
    "You are a helpful assistant. Answer ONLY using the provided context. "
    "If not in the context, say you don't know. Keep answers concise and include short quotes."
)

def build_prompt(query: str, docs: List[Document]) -> str:
    ctx_parts = []
    for i, d in enumerate(docs, 1):
        m = d.metadata or {}
        tag = f"[Doc {i}] {m.get('source','unknown')}"
        if m.get("page"): tag += f" (page {m['page']})"
        ctx_parts.append(f"{tag}\n{d.page_content}")
    ctx = "\n\n-----\n\n".join(ctx_parts) if ctx_parts else "(no context)"
    return f"{SYS}\n\n# Context\n{ctx}\n\n# Question\n{query}\n"

def generate_answer(query: str, docs: List[Document]) -> str:
    prompt = build_prompt(query, docs)
    llm = ChatOllama(model=S.OLLAMA_CHAT_MODEL, base_url=S.OLLAMA_BASE_URL, temperature=0)
    out = llm.invoke(prompt)
    return (out.content or "").strip()
