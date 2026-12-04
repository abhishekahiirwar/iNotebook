# iNotebook — AI-Powered Cloud Knowledge Workspace

**Live App:** [https://i-notebook-ashy.vercel.app](https://i-notebook-ashy.vercel.app)  
**Instant Recruiter Access:** Click **"Try Instant Demo (No Signup)"** on the login screen to explore a pre-seeded technical workspace with full RAG search and AI summarization.

---

## Key Engineering Highlights

* **Semantic RAG Search (`gemini-embedding-001`):** Automatically generates vector embeddings when notes are created or updated and ranks notes by cosine similarity to answer natural-language queries across the user's knowledge base.
* **Structured AI Summarization & Auto-Tagging (`gemini-3.5-flash-lite`):** Uses strict JSON-schema structured outputs to extract concise bullet summaries and normalized technical tags in a single pass.
* **1-Click Recruiter Demo Sandbox:** Dedicated `/api/auth/demo-login` endpoint that provisions an isolated demo session pre-populated with technical notes on Dynamic Programming, Segment Trees, Explainable AI (SHAP), and System Design.
* **Production Hardening:** Secured with JWT authentication, `bcryptjs` password hashing, `helmet` HTTP security headers, `express-rate-limit` brute-force protection, strict CORS origin validation, and persistent light/dark UI theming.

---

## System Architecture

* **Frontend:** React 18, React Router v6, Context API, Bootstrap 5 (hosted on **Vercel**)
* **Backend:** Node.js, Express.js, Mongoose ODM, Google GenAI SDK (`@google/genai`) (hosted on **Render**)
* **Database:** MongoDB Atlas (Cloud cluster storing user credentials, notes, tags, and embedding vectors)

---

## Local Development Setup

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/abhishekahiirwar/iNotebook.git](https://github.com/abhishekahiirwar/iNotebook.git)
   cd iNotebook