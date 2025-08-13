from __future__ import annotations
import os
from typing import List, Tuple, Dict, Any
from pypdf import PdfReader
import docx2txt

def extract_pdf(path: str) -> List[Tuple[str, Dict[str, Any]]]:
    out = []
    reader = PdfReader(path)
    for i, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        if text.strip():
            out.append((text, {"page": i + 1}))
    return out

def extract_docx(path: str):
    text = docx2txt.process(path) or ""
    return [(text, {})] if text.strip() else []

def extract_txt(path: str):
    with open(path, "r", encoding="utf-8", errors="ignore") as f:
        text = f.read()
    return [(text, {})] if text.strip() else []

def extract_any(path: str):
    ext = os.path.splitext(path)[1].lower()
    if ext == ".pdf": return extract_pdf(path)
    if ext == ".docx": return extract_docx(path)
    if ext in {".txt", ".md"}: return extract_txt(path)
    raise ValueError(f"Unsupported file type: {ext}")
