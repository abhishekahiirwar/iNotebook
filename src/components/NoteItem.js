import React, { useContext, useState } from "react";
import noteContext from "../context/notes/noteContext";

const NoteItem = (props) => {
  const { deleteNote, enhanceNoteWithAI } = useContext(noteContext);
  const { note, updateNote, showAlert } = props;
  const [loadingAI, setLoadingAI] = useState(false);

  const handleAIEnhance = async () => {
    setLoadingAI(true);
    try {
      await enhanceNoteWithAI(note._id);
      showAlert("AI Summary & Smart Tags generated!", "success");
    } catch (error) {
      showAlert(error.message || "AI enhancement failed", "danger");
    } finally {
      setLoadingAI(false);
    }
  };

  const formattedDate = note.updatedAt
    ? new Date(note.updatedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <div className="col-md-6 col-lg-4 mb-4">
      <div className="card-modern h-100 p-3 d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span
            className="badge rounded-pill px-2 py-1"
            style={{ backgroundColor: "#eef2ff", color: "#4f46e5" }}
          >
            {note.tag || "General"}
          </span>
          <div className="d-flex align-items-center gap-2">
            {formattedDate && <small className="text-muted">{formattedDate}</small>}
            <button
              type="button"
              className="btn btn-sm btn-light border-0 text-secondary"
              title="Edit"
              onClick={() => updateNote(note)}
            >
              <i className="fa-regular fa-pen-to-square"></i>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-light border-0 text-danger"
              title="Delete"
              onClick={() => {
                deleteNote(note._id);
                showAlert("Note deleted", "success");
              }}
            >
              <i className="fa-regular fa-trash-can"></i>
            </button>
          </div>
        </div>

        <h5 className="fw-semibold mb-2">{note.title}</h5>

        <p
          className="text-secondary small flex-grow-1 mb-3"
          style={{ whiteSpace: "pre-line", lineHeight: "1.55" }}
        >
          {note.description}
        </p>

        {note.aiSummary && (
          <div className="ai-summary-box mb-2">
            <strong className="text-dark">AI Summary: </strong>
            {note.aiSummary}
          </div>
        )}

        {note.aiTags && note.aiTags.length > 0 && (
          <div className="d-flex flex-wrap gap-1 mb-3">
            {note.aiTags.map((t, idx) => (
              <span
                key={idx}
                className="badge rounded-pill bg-light text-secondary border fw-normal"
              >
                #{t}
              </span>
            ))}
          </div>
        )}

        <button
          className="btn btn-sm btn-ai-subtle w-100 mt-auto"
          onClick={handleAIEnhance}
          disabled={loadingAI}
        >
          {loadingAI ? "Generating AI Insights..." : "✨ AI Summarize & Tag"}
        </button>
      </div>
    </div>
  );
};

export default NoteItem;