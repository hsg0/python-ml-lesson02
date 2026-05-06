# python-ml-lesson02

A hands-on lesson project that connects **Python ML tooling**, **FastAPI**, **MongoDB Atlas**, and a **Next.js** frontend. You explore classic REST patterns (movies), GPU-aware PyTorch checks, and a **semantic search + LLM explanation** flow built on vector embeddings.

## Direction

The goal is to learn incrementally:

1. **Environment & ML runtime** — Confirm Python, PyTorch, and CUDA/GPU behavior through the API and UI.
2. **Data & APIs** — Read structured documents from MongoDB (`sample_mflix`) with pagination and filters.
3. **Vectors & search** — Turn natural-language queries into embeddings, run **MongoDB Vector Search**, and return ranked movies by plot similarity.
4. **RAG-style explanations** — Feed retrieved movies into **OpenAI** so the model explains matches and recommends a short list *only* from what was retrieved (no hallucinated titles).

This repo is intentionally **full-stack**: one backend serves JSON, one frontend demonstrates consumption from the browser.

## What this project is

| Piece | Role |
|--------|------|
| **Backend** (`BACKEND/backend/`) | FastAPI app: MongoDB (Motor), rate limiting, movie CRUD-style reads, PyTorch status, Voyage embeddings, vector search, OpenAI explanations. |
| **Frontend** (`FRONTEND/ml-lesson02/`) | Next.js App Router UI: home movie explorer, ML lesson dashboard, vector search + “Ask AI”. |
| **Database** | MongoDB Atlas; primary lesson data is **`sample_mflix.embedded_movies`** (sample dataset, often with embedding fields). |

## How it works (high level)

```mermaid
flowchart LR
  subgraph browser [Next.js frontend]
    UI[Pages: Home, ML Lesson, Vector Search]
  end

  subgraph api [FastAPI backend :8020]
    Movies["/movies ..."]
    ML["/api/ml/..."]
    Vec["/api/vector/..."]
  end

  subgraph external [External services]
    Voyage[Voyage AI embeddings]
    OAI[OpenAI Responses API]
  end

  subgraph atlas [MongoDB Atlas]
    Mflix[(sample_mflix.embedded_movies)]
    Idx[Vector Search index]
  end

  UI --> Movies
  UI --> ML
  UI --> Vec

  Movies --> Mflix
  Vec -->|embed query| Voyage
  Voyage --> Vec
  Vec -->|vectorSearch aggregate| Mflix
  Mflix --> Idx

  Vec -->|context from results| OAI
  OAI --> Vec
```

### Vector search path

1. User submits a **text query** (e.g. “space adventure”).
2. Backend calls **Voyage** (`voyage-3-large`) with `input_type="query"` and **`output_dimension` aligned to your Atlas index** (e.g. 2048).
3. Backend runs **`$vectorSearch`** on `embedded_movies` using the configured index name and vector field (e.g. `plot_embedding_voyage_3_large`).
4. Results are **projected** to safe display fields plus **`vectorSearchScore`**.

### Recommend (“Ask AI”) path

1. Same vector retrieval as above (top *N* movies).
2. Backend builds a **text context** from those movies only (title, year, genres, score, plot).
3. **OpenAI** (`OPENAI_MODEL`, default `gpt-4.1-mini`) receives a prompt that asks for an explanation and **top 3 picks from the retrieved set only**.
4. Response text is returned with the original search payload so the UI can show cards + narrative.

### Movie explorer path

Standard **Motor** queries against `embedded_mflix`: list with skip/limit, filter by genre or type, or fetch by exact title. Responses are validated with Pydantic and BSON-safe handling where needed.

### ML lesson path

Backend uses **PyTorch** to report device/CUDA info and run a tiny GPU/CPU matrix multiply; the frontend triggers those endpoints for demos.

## Repository layout

```
python-ml-lesson02/
├── BACKEND/backend/          # FastAPI + uv (Python 3.14+)
│   ├── main.py               # App entry, CORS, routers, lifespan → MongoDB
│   ├── config/               # mongoDB.py, openAI.py
│   ├── routes/               # movieRoutes, mlRoutes, vectorRoutes
│   ├── controllers/
│   ├── services/             # mlService, embeddingService, vectorService, llmService
│   ├── models/
│   └── pyproject.toml        # Dependencies (FastAPI, Motor, torch, voyageai, openai, …)
├── FRONTEND/ml-lesson02/     # Next.js 16 + React 19 + Tailwind 4
│   └── src/
│       ├── app/              # page.js, mlLesson02/, vectorSearch/
│       └── lib/              # apiClient, moviesApi, mlApi, vectorApi
└── README.md
```

## Configuration (backend)

Copy `BACKEND/backend/.env.example` to `.env` and set:

| Variable | Purpose |
|----------|---------|
| `MONGODB_URI` | Atlas connection string (required for startup). |
| `VOYAGE_API_KEY` | Embeddings for vector search / recommend. |
| `OPENAI_API_KEY` | LLM explanations on `/api/vector/recommend`. |
| `OPENAI_MODEL` | Optional override (default in `config/openAI.py`). |
| `APP_ENV` | `development` enables verbose logging behavior in code paths. |
| `CORS_ORIGINS` | Optional comma-separated extra origins for the browser. |

Frontend: set `NEXT_PUBLIC_API_BASE_URL` (no trailing slash) if the API is not `http://127.0.0.1:8020`.

## Running locally

**Backend** (from `BACKEND/backend/`):

```bash
uv sync
uv run python main.py
```

API listens on **`http://127.0.0.1:8020`**. Check `GET /health` and `GET /ready` (Mongo ping).

**Frontend** (from `FRONTEND/ml-lesson02/`):

```bash
npm install
npm run dev
```

Open the URL Next prints (typically **`http://localhost:3000`**).

## Main HTTP surfaces

| Prefix | Examples |
|--------|-----------|
| `/movies` | List, by genre, by type, by title |
| `/api/ml` | `/status`, `/gpu-test` |
| `/api/vector` | `/status`, `/indexes`, `/sample-fields`, `/search`, `/recommend` |

Interactive docs: **`http://127.0.0.1:8020/docs`** (FastAPI Swagger).

## Prerequisites / notes

- **Atlas**: Load sample data / embedding fields and create a **Vector Search** index that matches your code (`VECTOR_INDEX_NAME`, `VECTOR_FIELD_NAME`, dimensions).
- **Keys**: Never commit `.env` or paste API keys into screenshots or chats; rotate if exposed.
- **Rate limits**: Movie routes use SlowAPI (`limiter/limiter.py`).

---

This README describes the intended teaching arc and runtime wiring; adjust index names, model IDs, and env defaults to match your Atlas cluster and API keys.
