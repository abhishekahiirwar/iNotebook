import React, { useState } from "react";
import NoteContext from "./noteContext";

const API_HOST = process.env.REACT_APP_API_URL || "http://localhost:5000";

const NoteState = (props) => {
  const [notes, setNotes] = useState([]);

  // 1. Fetch all notes (supports optional search & tag filters)
  const getNotes = async (search = "", tag = "All") => {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (tag && tag !== "All") params.append("tag", tag);

    const response = await fetch(
      `${API_HOST}/api/notes/fetchallnotes?${params.toString()}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "auth-token": localStorage.getItem("token"),
        },
      }
    );
    const json = await response.json();
    if (Array.isArray(json)) {
      setNotes(json);
    }
  };

  // 2. Add a Note
  const addNote = async (title, description, tag) => {
    const response = await fetch(`${API_HOST}/api/notes/addnote`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "auth-token": localStorage.getItem("token"),
      },
      body: JSON.stringify({ title, description, tag: tag || "General" }),
    });
    const note = await response.json();
    if (note._id) {
      setNotes((prev) => [note, ...prev]);
    }
  };

  // 3. Delete a Note
  const deleteNote = async (id) => {
    await fetch(`${API_HOST}/api/notes/deletenote/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "auth-token": localStorage.getItem("token"),
      },
    });
    setNotes((prev) => prev.filter((note) => note._id !== id));
  };

  // 4. Edit a Note
  const editNote = async (id, title, description, tag) => {
    const response = await fetch(`${API_HOST}/api/notes/updatenote/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "auth-token": localStorage.getItem("token"),
      },
      body: JSON.stringify({ title, description, tag }),
    });
    const json = await response.json();
    if (json.note) {
      setNotes((prev) =>
        prev.map((n) => (n._id === id ? json.note : n))
      );
    }
  };

  // 5. AI Summarize & Smart-Tag a Note
  const enhanceNoteWithAI = async (id) => {
    const response = await fetch(`${API_HOST}/api/notes/ai-enhance/${id}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "auth-token": localStorage.getItem("token"),
      },
    });
    const json = await response.json();
    if (!response.ok) {
      throw new Error(json.error || "AI enhancement failed");
    }
    if (json.note) {
      setNotes((prev) =>
        prev.map((n) => (n._id === id ? json.note : n))
      );
    }
    return json.note;
  };

  // 6. RAG Semantic Search ("Ask My Notes")
  const askNotesAI = async (query) => {
    const response = await fetch(`${API_HOST}/api/notes/ask`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "auth-token": localStorage.getItem("token"),
      },
      body: JSON.stringify({ query }),
    });
    const json = await response.json();
    if (!response.ok) {
      throw new Error(json.error || "Semantic search failed");
    }
    return json; // { answer, sources }
  };

  return (
    <NoteContext.Provider
      value={{
        notes,
        addNote,
        deleteNote,
        editNote,
        getNotes,
        enhanceNoteWithAI,
        askNotesAI,
      }}
    >
      {props.children}
    </NoteContext.Provider>
  );
};

export default NoteState;