import React, { useContext, useState } from "react";
import noteContext from "../context/notes/noteContext";

const AddNote = (props) => {
  const { addNote } = useContext(noteContext);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState({ title: "", description: "", tag: "" });

  const handleClick = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addNote(note.title, note.description, note.tag || "General");
      setNote({ title: "", description: "", tag: "" });
      props.showAlert("Note saved & vector-indexed for AI search!", "success");
    } catch {
      props.showAlert("Failed to save note", "danger");
    } finally {
      setSaving(false);
    }
  };

  const onChange = (e) => setNote({ ...note, [e.target.name]: e.target.value });

  return (
    <div className="card-modern p-4 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="fw-bold mb-0">New Note</h5>
        <span className="badge bg-light text-secondary border">Auto-Indexed for RAG</span>
      </div>
      <form onSubmit={handleClick}>
        <div className="row g-3 mb-3">
          <div className="col-md-8">
            <input
              type="text"
              className="form-control form-control-modern"
              name="title"
              placeholder="Note title (e.g., Segment Tree Lazy Propagation)"
              value={note.title}
              onChange={onChange}
              minLength={3}
              required
            />
          </div>
          <div className="col-md-4">
            <input
              type="text"
              className="form-control form-control-modern"
              name="tag"
              placeholder="Category tag (e.g., DSA, ML, Work)"
              value={note.tag}
              onChange={onChange}
            />
          </div>
        </div>

        <div className="mb-3">
          <textarea
            className="form-control form-control-modern"
            name="description"
            rows="3"
            placeholder="Write your note content here..."
            value={note.description}
            onChange={onChange}
            minLength={5}
            required
          />
        </div>

        <div className="d-flex justify-content-end">
          <button
            disabled={
              saving || note.title.trim().length < 3 || note.description.trim().length < 5
            }
            type="submit"
            className="btn btn-indigo px-4"
          >
            {saving ? "Saving & Embedding..." : "+ Save Note"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddNote;