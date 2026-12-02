> **📌 Portfolio version:** this project is a portfolio version of the kind of system I build for companies. Client data is confidential and can't be shared publicly, so it is built on non-confidential data that mirrors a real business scenario — the data used is described in this README.

﻿# AI Knowledge Base Platform

A senior‑level, production‑style demo of a Notion + ChatGPT workspace. This project showcases how to integrate AI into a real app with rich‑text editing, semantic search, summaries, and document‑aware Q&A.

## What This Proves
- You can integrate AI into a real, production‑grade application.
- You can index and query user content with embeddings + vector search.
- You can build AI assistants that answer from your own data.
- You can ship it with reliable dev tooling and Dockerized infrastructure.

## Core Features
- **Workspace documents** with rich‑text editing (TipTap)
- **AI assistant** for document Q&A
- **Semantic search** across workspace content
- **Embeddings + vector indexing** using pgvector
- **AI summaries** for documents
- **Document sharing links**
- **Version history** on every save

## Tech Stack
- **Next.js App Router** for UI + API
- **Tailwind CSS v4** for styling
- **Prisma ORM** for data access
- **PostgreSQL + pgvector** for semantic search
- **OpenAI API** for chat + embeddings

## System Architecture (High‑Level)
1. **Editor updates** are saved to the database as JSON + plain text.
2. **Indexing** chunks the text and generates embeddings via OpenAI.
3. **Vector search** finds the best matching chunks for a query.
4. **AI responses** are grounded on retrieved chunks only.
5. **Summaries** are generated on demand for the active document.

## Environment Variables
Create `.env.local` from `.env.example` and set:
- `DATABASE_URL` — Postgres connection string
- `OPENAI_API_KEY` — your API key
- `OPENAI_MODEL` — defaults to `gpt-5.4`
- `OPENAI_EMBEDDING_MODEL` — defaults to `text-embedding-3-small`

## Local Development
1. Install dependencies
```bash
npm install
```

2. Create environment file
```bash
cp .env.example .env.local
```

3. Start Postgres + pgvector
```bash
docker compose up -d db
```

4. Apply migrations + seed
```bash
npm run db:migrate
npm run db:seed
```

5. Start dev server
```bash
npm run dev
```

Open http://localhost:3000

## Docker (Full Stack)
```bash
docker compose up --build
```

## Folder Structure
```
AI Knowledge Base Platform/
├─ prisma/
│  ├─ migrations/
│  ├─ schema.prisma
│  └─ seed.js
├─ src/
│  ├─ app/
│  │  ├─ _components/
│  │  │  ├─ AppShell.tsx
│  │  │  └─ KnowledgeEditor.tsx
│  │  ├─ api/
│  │  │  ├─ ai/
│  │  │  │  ├─ chat/route.ts
│  │  │  │  └─ summary/route.ts
│  │  │  ├─ documents/
│  │  │  │  ├─ route.ts
│  │  │  │  └─ [id]/
│  │  │  │     ├─ route.ts
│  │  │  │     ├─ share/route.ts
│  │  │  │     └─ versions/route.ts
│  │  │  ├─ index/route.ts
│  │  │  ├─ search/route.ts
│  │  │  └─ workspaces/route.ts
│  │  ├─ share/[token]/page.tsx
│  │  ├─ globals.css
│  │  ├─ layout.tsx
│  │  └─ page.tsx
│  └─ lib/
│     ├─ chunking.ts
│     ├─ embeddings.ts
│     ├─ env.ts
│     ├─ indexing.ts
│     ├─ openai.ts
│     ├─ prisma.ts
│     ├─ search.ts
│     └─ text.ts
├─ docker-compose.yml
├─ Dockerfile
├─ prisma.config.ts
├─ .env.example
└─ README.md
```

## Key Implementation Notes
- **Indexing strategy**: text is chunked with overlap to preserve context.
- **Vector search**: pgvector cosine distance used for semantic retrieval.
- **Safety**: AI answers are grounded only on retrieved chunks.
- **Extensibility**: separate `lib/` utilities make it easy to add new AI workflows.

## Troubleshooting
- If Prisma can’t find the database, check `DATABASE_URL` in `.env.local`.
- If the UI shows no data, run migrations + seed again.
- If `next dev` fails with a lock, delete `.next/dev/lock` and restart.

---
Built to demonstrate senior‑level engineering: clean architecture, strong DX, and real AI integration.
