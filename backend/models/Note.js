const mongoose = require("mongoose");
const { Schema } = mongoose;

const NotesSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    tag: {
      type: String,
      default: "General",
      trim: true,
    },
    aiSummary: {
      type: String,
      default: "",
    },
    aiTags: {
      type: [String],
      default: [],
    },
    embedding: {
      type: [Number],
      default: [],
      select: false, // Excluded from normal GET queries to keep payloads fast
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Compound index for fast per-user sorted retrieval and tag filtering
NotesSchema.index({ user: 1, updatedAt: -1 });
NotesSchema.index({ user: 1, tag: 1 });

module.exports = mongoose.model("notes", NotesSchema);