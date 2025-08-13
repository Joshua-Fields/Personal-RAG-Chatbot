# Personal Knowledge RAG (Ollama-powered)

A clean, local-first **Retrieval-Augmented Generation** chatbot that indexes your own files and answers questions about them.
It uses:

* **FastAPI** backend (Python)
* **Ollama** for local LLM + embeddings (free)
* **Cross-encoder re-ranker** (boosts answer quality)
* **Next.js + shadcn/ui** frontend (TypeScript, Tailwind)
* Optional **text-to-speech** for voice answers

Runs fully on your machine. No OpenAI bill required.

---

## ✨ Features

* Drag-and-drop **PDF/DOCX/TXT/MD** upload
* Chunking + **Ollama embeddings** → vector store
* **BM25 + dense** retrieval (hybrid optional if you enable)
* **Cross-encoder re-ranking** (MS MARCO MiniLM) for higher precision
* Streamlined **chat UI** with citations and controls for `k` and `top_n`
* **Voice playback** (optional TTS endpoint)
* **Clear index** button to wipe memory and start fresh

---

## 🧱 Project Layout

```
personal-knowledge-rag/
├─ backend/
│  ├─ app.py
│  ├─ requirements.txt
│  └─ src/
│     ├─ config.py
│     ├─ parsers.py
│     ├─ vectorstore.py
│     ├─ ranking.py
│     └─ rag.py
└─ frontend/
   ├─ package.json
   ├─ next.config.mjs
   ├─ postcss.config.mjs
   ├─ tailwind.config.ts
   ├─ tsconfig.json
   ├─ .env.local
   ├─ app/
   │  ├─ layout.tsx
   │  └─ page.tsx
   ├─ lib/utils.ts
   ├─ components/
   │  ├─ chat.tsx
   │  ├─ upload-zone.tsx
   │  └─ ui/
   │     ├─ button.tsx
   │     ├─ input.tsx
   │     ├─ textarea.tsx
   │     ├─ card.tsx
   │     └─ scroll-area.tsx
   └─ styles/
      └─ globals.css
```

---

## 🛠 Prerequisites

* **Python** 3.12 (recommended)
* **Node.js** 18/20 (LTS)
* **Ollama** installed and running → [https://ollama.com](https://ollama.com)
* (Windows) **Microsoft C++ Build Tools** is helpful if you ever build native wheels

Pull the models you’ll use:

```bash
ollama pull llama3.1:8b
ollama pull nomic-embed-text
```

> You can use other models (e.g., `mistral`, `phi4`)—just update the env vars below.

---

## 🔑 Environment Variables

### Backend (`backend/.env`) – create this file

```dotenv
# Ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
EMBED_MODEL=nomic-embed-text
LLM_MODEL=llama3.1:8b

# RAG tuning
CHUNK_SIZE=900
CHUNK_OVERLAP=120
K=8
TOP_N=3

# Storage (folder created automatically if needed)
VECTOR_DIR=./data/index

# CORS (set your frontend origin in prod)
ALLOWED_ORIGINS=*

# (Optional) Azure TTS for /tts route
AZURE_TTS_KEY=
AZURE_TTS_REGION=
AZURE_TTS_VOICE=en-GB-SoniaNeural
```

### Frontend (`frontend/.env.local`) – create this file

```dotenv
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

---

## ▶️ How to Run (Local)

### 1) Start the backend (FastAPI)

From `personal-knowledge-rag/backend`:

```bash
# Windows PowerShell
py -3.12 -m venv venv
source venv/scripts/activate

# macOS/Linux
# python3 -m venv venv
# source venv/bin/activate


pip install -r requirements.txt

# run API
uvicorn app:app --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`.

**Main endpoints:**

* `POST /ingest` — form-data upload of files
* `POST /query` — `{ "query": "...", "k": 8, "top_n": 3 }`
* `POST /clear` — clears the index
* `POST /tts` — `{ "text": "..." }` → MP3 (requires Azure keys)

### 2) Start the frontend (Next.js)

From `personal-knowledge-rag/frontend`:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

---

## 🧠 How it works (RAG pipeline)

1. **Parsing** (`parsers.py`)
   Extract text from PDFs, DOCX, TXT, MD.

2. **Chunking** (`vectorstore.py`)
   Split into overlapping chunks (`CHUNK_SIZE`, `CHUNK_OVERLAP`).

3. **Embedding** (Ollama `nomic-embed-text`)
   Create dense vectors and save to a local vector index.

4. **Retrieval** (`rag.py`)
   k-NN search retrieves top-K candidate chunks.

5. **Re-ranking** (`ranking.py`)
   Cross-encoder (MS MARCO MiniLM) reorders the candidates—better precision.

6. **Generation** (`rag.py`)
   Selected chunks are composed into context and passed to the LLM (Ollama `llama3.1:8b`) to produce an answer with citations.

---

## 🧪 Quick Test (API)

```bash
# Upload
curl -F "files=@/path/to/your.pdf" http://localhost:8000/ingest

# Ask a question
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{ "query":"What are the key points?", "k":8, "top_n":3 }'
```

---

## 🗣 Voice Answers (Optional)

If you set `AZURE_TTS_KEY` and `AZURE_TTS_REGION` in `backend/.env`, the frontend can call `/tts` and play back speech.
Toggle “Voice” on in the UI.

---

## 🚀 Deployment Options

* **Single VM (cheapest)**: Docker Compose with `ollama`, `backend`, `frontend` services on the same machine.
  Add Caddy/Nginx for HTTPS and a domain.

* **Local PC (free)**: Run both servers and share with friends using **Cloudflare Tunnel** (or Tailscale/Ngrok).

* **Vercel (UI) + small VM (API+Ollama)**: Free frontend; one small server for backend + Ollama.

> You don’t need OpenAI for any of these; Ollama keeps it free.

---

## 🧰 Troubleshooting

* **Ollama not found / connection refused**
  Make sure the Ollama app/daemon is running and `OLLAMA_BASE_URL` points to it.

* **Model not found**
  Run `ollama pull llama3.1:8b` and `ollama pull nomic-embed-text`.

* **Slow responses on CPU**
  Use smaller models (`mistral:7b`, `phi4`), reduce `k`, `top_n`, and chunk/context sizes.

* **Windows venv issues**
  Use `.\venv\Scripts\Activate.ps1` (PowerShell) or `.\venv\Scripts\activate.bat` (CMD).

* **CORS errors in browser**
  Set `ALLOWED_ORIGINS` in `backend/.env` to your frontend origin (e.g., `https://yourapp.vercel.app`).

* **TTS not working**
  Ensure `AZURE_TTS_KEY`/`AZURE_TTS_REGION` are set. The `/tts` route returns MP3 bytes.

* **First query slow**
  Hugging Face cross-encoder downloads on first use. Subsequent calls are fast.

---

## 📜 Scripts Cheat-Sheet

**Backend**

```bash
# from backend/
.\venv\Scripts\Activate.ps1           # Windows
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 8000
```

**Frontend**

```bash
# from frontend/
npm install
npm run dev
```

---

## 🔒 Notes

All data lives locally by default:

* Uploaded files → processed, embedded, and stored under `VECTOR_DIR`
* You can **Clear Index** at any time from the UI or `POST /clear`.

---

## ❤️ Credits

* Ollama team for local models
* SentenceTransformers for the cross-encoder re-ranker
* LangChain & friends for RAG building blocks
* shadcn/ui for elegant React primitives

---

If you get stuck on your specific environment (Windows, Docker, deployment), tell me which route you’re taking and I’ll give you a tailored command list.
