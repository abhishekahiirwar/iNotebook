require("dotenv").config();
const connectToMongo = require("./db");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

connectToMongo();
const app = express();
const port = process.env.PORT || 5000;

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,
  message: { error: "Too many auth requests, please try again later." },
});

const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15,
  message: { error: "AI rate limit reached, please wait a minute." },
});

app.use("/api/auth", authLimiter, require("./routes/auth"));
app.use("/api/notes/ai-enhance", aiLimiter);
app.use("/api/notes/ask", aiLimiter);
app.use("/api/notes", require("./routes/notes"));

app.get("/", (req, res) => {
  res.json({ status: "iNotebook AI API running" });
});

app.listen(port, () => {
  console.log(`iNotebook backend listening at http://localhost:${port}`);
});