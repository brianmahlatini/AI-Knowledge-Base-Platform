# AI Knowledge Base Platform

Notion + ChatGPT style knowledge workspace built with Next.js, Prisma, PostgreSQL + pgvector, and the OpenAI API.

## Features
- Workspace documents with rich text editing (TipTap)
- AI assistant for document Q&A
- Semantic search across content
- Embeddings + vector indexing
- AI summaries
- Document sharing links
- Version history

## Tech Stack
- Next.js App Router
- Tailwind CSS v4
- Prisma ORM
- PostgreSQL + pgvector
- OpenAI API

## Local Setup

1. Install dependencies
```bash
npm install
```

2. Configure environment
```bash
cp .env.example .env.local
```

3. Start PostgreSQL + pgvector (Docker)
```bash
docker compose up -d db
```

4. Apply migrations + seed
```bash
npm run db:migrate
npm run db:seed
```

5. Run the app
```bash
npm run dev
```

Open http://localhost:3000

## Full Docker Setup
```bash
docker compose up --build
```

## Prisma Notes
- Schema: `prisma/schema.prisma`
- Migration SQL includes `pgvector` + `pgcrypto` extensions.

## AI Notes
- `OPENAI_MODEL` defaults to `gpt-5.4`
- `OPENAI_EMBEDDING_MODEL` defaults to `text-embedding-3-small`
- Embeddings are re-generated on every document update.

## Project Structure
- `src/app` UI and API routes
- `src/lib` data + AI helpers
- `prisma` database schema + migrations
- `docker-compose.yml` Postgres + app

---
Built as a senior-level production-style demo showing AI in a real app.
