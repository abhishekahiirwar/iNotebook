import React from "react";

const About = () => {
  return (
    <div className="py-4">
      <div className="card-modern p-4">
        <h3 className="fw-bold mb-2">iNotebook AI — System Architecture</h3>
        <p className="text-muted mb-4">
          Full-stack cloud knowledge workspace combining MERN CRUD persistence with Retrieval-Augmented Generation (RAG) and structured LLM summarization.
        </p>

        <div className="row g-3">
          <div className="col-md-4">
            <div className="p-3 rounded-3 bg-light border h-100">
              <h6 className="fw-bold">Semantic RAG Search</h6>
              <p className="small text-secondary mb-0">
                Notes are embedded via <code>gemini-embedding-001</code> on
                creation/update and ranked via cosine similarity for grounded Q&amp;A.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="p-3 rounded-3 bg-light border h-100">
              <h6 className="fw-bold">Structured AI Insights</h6>
              <p className="small text-secondary mb-0">
                One-click summarization and topic tagging powered by{" "}
                <code>gemini-3.5-flash-lite</code> with strict JSON schema validation.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="p-3 rounded-3 bg-light border h-100">
              <h6 className="fw-bold">Production Hardening</h6>
              <p className="small text-secondary mb-0">
                Secured with JWT expiration, bcrypt password hashing, Helmet
                headers, Express rate limiting, and compound MongoDB indexes.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-top d-flex flex-wrap align-items-center gap-2">
          <span className="small fw-semibold text-muted me-1">Tech Stack:</span>
          {[
            "React 18",
            "Node.js & Express",
            "MongoDB Atlas",
            "Google GenAI SDK",
            "Vector Embeddings",
            "JWT & Helmet",
          ].map((tech) => (
            <span
              key={tech}
              className="badge rounded-pill px-3 py-1"
              style={{ backgroundColor: "#eef2ff", color: "#4f46e5" }}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;