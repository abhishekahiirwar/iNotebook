const express = require("express");
const User = require("../models/User");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fetchuser = require("../middleware/fetchuser");

const Note = require("../models/Note");

// Route 1: Create a user using POST "/api/auth/createuser"
router.post(
  "/createuser",
  [
    body("name", "Enter a valid name (min 3 chars)").trim().isLength({ min: 3 }),
    body("email", "Enter a valid email").isEmail().normalizeEmail(),
    body("password", "Password must be at least 6 characters").isLength({
      min: 6,
    }),
  ],
  async (req, res) => {
    let success = false;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success, errors: errors.array() });
    }

    try {
      let user = await User.findOne({ email: req.body.email });
      if (user) {
        return res
          .status(400)
          .json({ success, error: "A user with this email already exists" });
      }

      const salt = await bcrypt.genSalt(10);
      const secPass = await bcrypt.hash(req.body.password, salt);

      user = await User.create({
        name: req.body.name,
        email: req.body.email,
        password: secPass,
      });

      const data = { user: { id: user.id } };
      const authtoken = jwt.sign(data, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      success = true;
      return res.json({ success, authtoken });
    } catch (error) {
      console.error(error.message);
      return res.status(500).send("Internal Server Error");
    }
  }
);

// Route 2: Authenticate a user using POST "/api/auth/login"
router.post(
  "/login",
  [
    body("email", "Enter a valid email").isEmail().normalizeEmail(),
    body("password", "Password cannot be blank").exists(),
  ],
  async (req, res) => {
    let success = false;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success, errors: errors.array() });
    }

    const { email, password } = req.body;
    try {
      const user = await User.findOne({ email });
      if (!user) {
        return res
          .status(400)
          .json({ success, error: "Invalid email or password" });
      }

      const passwordCompare = await bcrypt.compare(password, user.password);
      if (!passwordCompare) {
        return res
          .status(400)
          .json({ success, error: "Invalid email or password" });
      }

      const data = { user: { id: user.id } };
      const authtoken = jwt.sign(data, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      success = true;
      return res.json({ success, authtoken });
    } catch (error) {
      console.error(error.message);
      return res.status(500).send("Internal Server Error");
    }
  }
);

// Route 3: Get logged-in user details using POST "/api/auth/getuser"
router.post("/getuser", fetchuser, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select("-password");
    return res.json(user);
  } catch (error) {
    console.error(error.message);
    return res.status(500).send("Internal Server Error");
  }
});

// Route 4: One-Click Recruiter Demo Login (auto-seeds sample notes if empty)
router.post("/demo-login", async (req, res) => {
  try {
    const demoEmail = "demo@inotebook.ai";
    let user = await User.findOne({ email: demoEmail });

    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const secPass = await bcrypt.hash("DemoRecruiter@2026", salt);
      user = await User.create({
        name: "Recruiter Demo",
        email: demoEmail,
        password: secPass,
      });
    }

    // Seed sample technical notes if the demo account has none
    const existingCount = await Note.countDocuments({ user: user._id });
    if (existingCount === 0) {
      await Note.insertMany([
        {
          user: user._id,
          title: "Dynamic Programming State Transitions",
          tag: "DSA",
          description:
            "When solving 2D DP problems like Edit Distance or Longest Common Subsequence, define dp[i][j] clearly for prefixes of length i and j. Optimize space from O(N*M) to O(min(N,M)) using two 1D rolling arrays when transitions only depend on the previous row.",
          aiSummary:
            "Define clear prefix states for 2D DP problems and optimize memory to O(min(N,M)) using rolling 1D arrays.",
          aiTags: ["DynamicProgramming", "Algorithms", "SpaceOptimization"],
        },
        {
          user: user._id,
          title: "SHAP Explainability in Geospatial ML",
          tag: "Research",
          description:
            "SHAP (SHapley Additive exPlanations) quantifies each environmental feature's marginal contribution to tree-based ensemble predictions. Summary beeswarm plots reveal global feature importance while waterfall plots audit individual high-risk spatial grid predictions.",
          aiSummary:
            "SHAP attributes marginal feature contributions for ensemble models using beeswarm plots for global insights and waterfall plots for local audits.",
          aiTags: ["ExplainableAI", "SHAP", "MachineLearning"],
        },
        {
          user: user._id,
          title: "RAG Cosine Similarity Architecture",
          tag: "SystemDesign",
          description:
            "Retrieval-Augmented Generation embeds documents into dense vectors at write-time using gemini-embedding-001. At query-time, the user prompt is embedded and ranked via cosine similarity against stored vectors to inject top-k grounded context into the LLM prompt.",
          aiSummary:
            "RAG pairs write-time vector embeddings with cosine similarity retrieval to ground LLM responses in top-k relevant documents.",
          aiTags: ["RAG", "VectorSearch", "LLMArchitecture"],
        },
        {
          user: user._id,
          title: "Type Systems & Memory Management Notes",
          tag: "CSFundamentals",
          description:
            "Static type checking catches type mismatches at compile time, whereas dynamic typing defers checks to runtime. Stack allocation provides deterministic O(1) push/pop lifetimes, while heap allocation requires garbage collection or ownership rules (like RAII in C++).",
          aiSummary:
            "Contrasts compile-time static typing with runtime dynamic typing and deterministic stack lifetimes with heap memory management.",
          aiTags: ["ProgrammingLanguages", "MemoryManagement", "Compilers"],
        },
      ]);
    }

    const data = { user: { id: user.id } };
    const authtoken = jwt.sign(data, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.json({ success: true, authtoken });
  } catch (error) {
    console.error("Demo login error:", error.message);
    return res.status(500).json({ success: false, error: "Demo login failed" });
  }
});

module.exports = router;