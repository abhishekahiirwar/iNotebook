# iNotebook AI — Cloud Knowledge & Semantic Note Assistant

An AI-powered full-stack MERN knowledge workspace that combines secure CRUD note management with **Retrieval-Augmented Generation (RAG) semantic search** and **structured LLM summarization** powered by Google Gemini.

> **Live Demo:** `[Add your Vercel URL here after deployment]` *(Includes a 1-click **Try Instant Demo** workspace with pre-seeded technical notes—no signup required)*

---

## Key Features

- **RAG Semantic Search ("Ask Your Notes"):** Automatically embeds note titles and contents into dense vector representations using `gemini-embedding-001` at write-time. User queries are embedded and ranked via cosine similarity to synthesize grounded answers with source attribution and similarity percentages.
- **One-Click AI Summarizer & Smart Tagger:** Uses `gemini-3.5-flash-lite` with strict JSON schema validation (`responseSchema`) to generate concise 1–2 sentence TL;DR summaries and 3–4 topic tags per note.
- **1-Click Recruiter Demo Mode:** Dedicated `/api/auth/demo-login` endpoint that automatically provisions and seeds a sample technical workspace if empty, enabling instant exploration without manual registration.
- **Modern SaaS UI with Persistent Dark/Light Mode:** Built with React, Context API, dynamic category filter pills, instant keyword/tag filtering, and `localStorage`-persisted light/dark themes.
- **Production Backend Hardening:** Stateless JWT authentication with 7-day expiration, `bcryptjs` password hashing, `helmet` HTTP security headers, `express-rate-limit` brute-force/quota protection, input validation via `express-validator`, and compound MongoDB indexes.

---

## System Architecture

```text
React Frontend (Vercel)
   │  REST API + JWT (auth-token header)
   ▼
Node.js / Express Backend (Render)
   ├── /api/auth/*   ──► bcryptjs + JWT + Auto-Seeded Demo Login
   ├── /api/notes/*  ──► Compound-Indexed CRUD + Tag/Keyword Filtering
   ├── /ai-enhance   ──► Gemini 3.5 Flash-Lite (Structured JSON Summary & Tags)
   └── /ask (RAG)    ──► gemini-embedding-001 + Cosine Similarity + Grounded Q&A
   │
   ▼
MongoDB Atlas (Users, Notes, AI Metadata & Vector Embeddings)