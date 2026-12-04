import React, { useContext, useEffect, useRef, useState } from "react";
import noteContext from "../context/notes/noteContext";
import NoteItem from "./NoteItem";
import AddNote from "./AddNote";
import { useNavigate } from "react-router-dom";

const Notes = (props) => {
  const { notes, getNotes, editNote, askNotesAI } = useContext(noteContext);
  const history = useNavigate();

  const [aiQuery, setAiQuery] = useState("");
  const [aiResponse, setAiResponse] = useState(null);
  const [askingAI, setAskingAI] = useState(false);

  const [searchFilter, setSearchFilter] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");

  useEffect(() => {
    if (localStorage.getItem("token")) {
      getNotes();
    } else {
      history("/login");
    }
    // eslint-disable-next-line
  }, []);

  const ref = useRef(null);
  const refClose = useRef(null);
  const [note, setNote] = useState({
    id: "",
    etitle: "",
    edescription: "",
    etag: "",
  });

  const updateNote = (currentNote) => {
    ref.current.click();
    setNote({
      id: currentNote._id,
      etitle: currentNote.title,
      edescription: currentNote.description,
      etag: currentNote.tag,
    });
  };

  const handleClick = async () => {
    try {
      await editNote(note.id, note.etitle, note.edescription, note.etag);
      props.showAlert("Updated Successfully", "success");
    } catch {
      props.showAlert("Error updating note", "danger");
    }
    refClose.current.click();
  };

  const onChange = (e) => setNote({ ...note, [e.target.name]: e.target.value });

  const handleAskAI = async (e) => {
    e.preventDefault();
    if (aiQuery.trim().length < 2) return;
    setAskingAI(true);
    try {
      const result = await askNotesAI(aiQuery);
      setAiResponse(result);
    } catch (err) {
      props.showAlert(err.message || "AI Search failed", "danger");
    } finally {
      setAskingAI(false);
    }
  };

  // Build unique category pills dynamically from user notes
  const uniqueTags = ["All", ...new Set(notes.map((n) => n.tag || "General"))];

  const filteredNotes = notes.filter((n) => {
    const matchesTag = selectedTag === "All" || (n.tag || "General") === selectedTag;
    const q = searchFilter.toLowerCase();
    const matchesSearch =
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.description.toLowerCase().includes(q) ||
      (n.aiTags && n.aiTags.some((t) => t.toLowerCase().includes(q)));
    return matchesTag && matchesSearch;
  });

  return (
    <div className="py-3">
      {/* Top Semantic RAG Search Bar */}
      <div className="ai-search-card p-4 mb-4">
        

        <div className="d-flex align-items-center gap-2 mb-2">
          <span className="badge" style={{ backgroundColor: "#4f46e5" }}>
            AI Search
          </span>
          <h5 className="fw-bold mb-0">Ask Your Notes</h5>
        </div>
        <p className="text-muted small mb-3">
          Ask questions in plain English to surface answers and connections across your saved notes.
        </p>

        <form className="d-flex gap-2" onSubmit={handleAskAI}>
          <input
            type="text"
            className="form-control form-control-modern bg-white"
            placeholder="e.g., 'Summarize my key notes on Dynamic Programming or SHAP'"
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
          />
          <button
            type="submit"
            className="btn btn-indigo px-4 text-nowrap"
            disabled={askingAI || aiQuery.trim().length < 2}
          >
            {askingAI ? "Thinking..." : "Ask AI"}
          </button>
        </form>

        {aiResponse && (
          <div className="mt-3 p-3 bg-white rounded-3 border">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <strong className="text-dark">Synthesized Answer</strong>
              <button
                type="button"
                className="btn-close btn-sm"
                onClick={() => setAiResponse(null)}
              ></button>
            </div>
            <p className="mb-2 small" style={{ whiteSpace: "pre-line", lineHeight: "1.6" }}>
              {aiResponse.answer}
            </p>
            {aiResponse.sources && aiResponse.sources.length > 0 && (
              <div className="pt-2 border-top d-flex flex-wrap align-items-center gap-1">
                <small className="text-muted me-1">Sources:</small>
                {aiResponse.sources.map((s) => (
                  <span
                    key={s._id}
                    className="badge rounded-pill"
                    style={{ backgroundColor: "#eef2ff", color: "#4f46e5" }}
                  >
                    {s.title} ({Math.round(s.similarity * 100)}%)
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Note Composer */}
      <AddNote showAlert={props.showAlert} />

      {/* Edit Modal */}
      <button
        ref={ref}
        type="button"
        className="btn btn-primary d-none"
        data-bs-toggle="modal"
        data-bs-target="#exampleModal"
      >
        Launch modal
      </button>
      <div className="modal fade" id="exampleModal" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow rounded-4">
            <div className="modal-header border-bottom-0">
              <h5 className="modal-title fw-bold">Edit Note</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label small fw-semibold">Title</label>
                <input
                  type="text"
                  className="form-control form-control-modern"
                  name="etitle"
                  value={note.etitle}
                  onChange={onChange}
                  minLength={3}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Content</label>
                <textarea
                  className="form-control form-control-modern"
                  name="edescription"
                  rows="4"
                  value={note.edescription}
                  onChange={onChange}
                  minLength={5}
                  required
                />
              </div>
              <div className="mb-2">
                <label className="form-label small fw-semibold">Category Tag</label>
                <input
                  type="text"
                  className="form-control form-control-modern"
                  name="etag"
                  value={note.etag}
                  onChange={onChange}
                />
              </div>
            </div>
            <div className="modal-footer border-top-0">
              <button ref={refClose} type="button" className="btn btn-light" data-bs-dismiss="modal">
                Cancel
              </button>
              <button
                disabled={
                  note.etitle.trim().length < 3 || note.edescription.trim().length < 5
                }
                onClick={handleClick}
                type="button"
                className="btn btn-indigo"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar + Notes Grid */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4 mb-3">
        <div className="d-flex flex-wrap align-items-center gap-2">
          <h5 className="fw-bold mb-0 me-2">Your Notes ({filteredNotes.length})</h5>
          {uniqueTags.map((t) => (
            <span
              key={t}
              className={`tag-pill ${selectedTag === t ? "active" : ""}`}
              onClick={() => setSelectedTag(t)}
            >
              {t}
            </span>
          ))}
        </div>

        <input
          type="text"
          className="form-control form-control-modern"
          style={{ maxWidth: "260px" }}
          placeholder="Search notes or #tags..."
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
        />
      </div>

      <div className="row">
        {filteredNotes.length === 0 && (
          <div className="col-12">
            <div className="card-modern p-5 text-center text-muted">
              No matching notes found. Create a note above to get started!
            </div>
          </div>
        )}
        {filteredNotes.map((item) => (
          <NoteItem
            key={item._id}
            updateNote={updateNote}
            showAlert={props.showAlert}
            note={item}
          />
        ))}
      </div>
    </div>
  );
};

export default Notes;