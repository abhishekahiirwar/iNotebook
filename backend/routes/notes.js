const express = require("express");
const router = express.Router();
const fetchuser = require("../middleware/fetchuser");
const Note = require("../models/Note");
const { body, validationResult } = require("express-validator");
const { GoogleGenAI, Type } = require("@google/genai");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Helper: Generate text embedding for semantic search
async function getEmbedding(text) {
  if (!process.env.GEMINI_API_KEY) return [];
  try {
    const response = await ai.models.embedContent({
      model: "gemini-embedding-001",
      contents: text,
    });
    return response.embeddings?.[0]?.values || [];
  } catch (err) {
    console.error("Embedding error:", err.message);
    return [];
  }
}

// Helper: Cosine similarity between two vectors
function cosineSimilarity(vecA, vecB) {
  if (!vecA.length || !vecB.length || vecA.length !== vecB.length) return 0;
  let dot = 0,
    normA = 0,
    normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return normA && normB ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : 0;
}

// Route 1: Get all notes (supports optional ?search= & ?tag= filtering)
router.get("/fetchallnotes", fetchuser, async (req, res) => {
  try {
    const { search, tag } = req.query;
    const filter = { user: req.user.id };

    if (tag && tag !== "All") {
      filter.$or = [{ tag }, { aiTags: tag }];
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const notes = await Note.find(filter).sort({ updatedAt: -1 });
    return res.json(notes);
  } catch (error) {
    console.error(error.message);
    return res.status(500).send("Internal Server Error");
  }
});

// Route 2: Add a new note + auto-compute vector embedding
router.post(
  "/addnote",
  fetchuser,
  [
    body("title", "Enter a valid title").trim().isLength({ min: 3 }),
    body("description", "Description must be at least 5 characters").isLength({
      min: 5,
    }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { title, description, tag } = req.body;
      const embedding = await getEmbedding(`${title}\n${description}`);

      const note = new Note({
        title,
        description,
        tag: tag || "General",
        embedding,
        user: req.user.id,
      });

      const savedNote = await note.save();
      const noteObj = savedNote.toObject();
      delete noteObj.embedding;
      return res.json(noteObj);
    } catch (error) {
      console.error(error.message);
      return res.status(500).send("Internal Server Error");
    }
  }
);

// Route 3: Update an existing note + refresh embedding if content changed
router.put("/updatenote/:id", fetchuser, async (req, res) => {
  const { title, description, tag } = req.body;
  try {
    let note = await Note.findById(req.params.id);
    if (!note) return res.status(404).send("Not Found");
    if (note.user.toString() !== req.user.id) {
      return res.status(401).send("Not Allowed");
    }

    const newNote = {};
    if (title) newNote.title = title;
    if (description) newNote.description = description;
    if (tag) newNote.tag = tag;

    if (title || description) {
      const updatedTitle = title || note.title;
      const updatedDesc = description || note.description;
      newNote.embedding = await getEmbedding(
        `${updatedTitle}\n${updatedDesc}`
      );
    }

    note = await Note.findByIdAndUpdate(
      req.params.id,
      { $set: newNote },
      { new: true }
    );
    return res.json({ note });
  } catch (error) {
    console.error(error.message);
    return res.status(500).send("Internal Server Error");
  }
});

// Route 4: Delete a note
router.delete("/deletenote/:id", fetchuser, async (req, res) => {
  try {
    let note = await Note.findById(req.params.id);
    if (!note) return res.status(404).send("Not Found");
    if (note.user.toString() !== req.user.id) {
      return res.status(401).send("Not Allowed");
    }

    note = await Note.findByIdAndDelete(req.params.id);
    return res.json({ Success: "Note has been deleted", note });
  } catch (error) {
    console.error(error.message);
    return res.status(500).send("Internal Server Error");
  }
});

// Route 5: AI Summarize & Smart-Tag a Note using Structured JSON Output
router.post("/ai-enhance/:id", fetchuser, async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res
        .status(500)
        .json({ error: "GEMINI_API_KEY is missing in backend .env" });
    }

    let note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ error: "Note not found" });
    if (note.user.toString() !== req.user.id) {
      return res.status(401).json({ error: "Not Allowed" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Analyze this note and return a concise 1-2 sentence summary and 3 to 4 short topic tags.\nTitle: ${note.title}\nContent: ${note.description}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["summary", "tags"],
        },
      },
    });

    const parsed = JSON.parse(response.text);
    note.aiSummary = parsed.summary;
    note.aiTags = parsed.tags;
    await note.save();

    return res.json({ note });
  } catch (error) {
    console.error("AI Enhance error:", error);
    return res
      .status(500)
      .json({ error: error.message || "Failed to generate AI summary" });
  }
});

// Route 6: RAG Semantic Search ("Ask My Notes") with embedding backfill
router.post("/ask", fetchuser, async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res
        .status(500)
        .json({ error: "GEMINI_API_KEY is missing in backend .env" });
    }

    const { query } = req.body;
    if (!query || query.trim().length < 2) {
      return res.status(400).json({ error: "Please enter a valid question" });
    }

    const userNotes = await Note.find({ user: req.user.id }).select(
      "+embedding"
    );
    if (!userNotes.length) {
      return res.json({
        answer: "You don't have any notes yet to search through.",
        sources: [],
      });
    }

    const queryEmbedding = await getEmbedding(query);

    // Backfill missing embeddings on the fly if a note was saved without one
    for (const n of userNotes) {
      if (
        (!n.embedding || n.embedding.length === 0) &&
        queryEmbedding.length > 0
      ) {
        const emb = await getEmbedding(`${n.title}\n${n.description}`);
        if (emb.length > 0) {
          n.embedding = emb;
          await Note.updateOne({ _id: n._id }, { $set: { embedding: emb } });
        }
      }
    }

    // Rank user's notes by cosine similarity (with fallback weight if embedding API unavailable)
    const ranked = userNotes
      .map((n) => ({
        _id: n._id,
        title: n.title,
        description: n.description,
        tag: n.tag,
        score:
          queryEmbedding.length && n.embedding?.length
            ? cosineSimilarity(queryEmbedding, n.embedding)
            : 0.5,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const contextBlock = ranked
      .map((n, idx) => `[Note ${idx + 1}: ${n.title}]\n${n.description}`)
      .join("\n\n");

    const answerRes = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Answer the user's question strictly using their personal notes below. If the notes don't contain the answer, say so clearly.\n\nUser Question: ${query}\n\nNotes:\n${contextBlock}`,
    });

    return res.json({
      answer: answerRes.text,
      sources: ranked.map(({ _id, title, tag, score }) => ({
        _id,
        title,
        tag,
        similarity: Number(score.toFixed(3)),
      })),
    });
  } catch (error) {
    console.error("Semantic Ask error:", error);
    return res
      .status(500)
      .json({ error: error.message || "Failed to query notes" });
  }
});

module.exports = router;