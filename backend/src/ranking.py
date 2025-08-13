from __future__ import annotations
from typing import List
from sentence_transformers import CrossEncoder

_RERANK_MODEL = "cross-encoder/ms-marco-MiniLM-L-6-v2"
_reranker = CrossEncoder(_RERANK_MODEL)

def rerank(query: str, docs: List, top_n: int = 5) -> List:
    if not docs: return []
    pairs = [(query, d.page_content) for d in docs]
    scores = _reranker.predict(pairs)
    ranked = sorted(zip(docs, scores), key=lambda x: x[1], reverse=True)
    return [d for d, _ in ranked[:top_n]]
