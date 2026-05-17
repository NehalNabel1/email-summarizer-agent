const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

let summaries = [];

// n8n sends summaries here
app.post("/api/summaries", (req, res) => {
  const { id, subject, summary, timestamp } = req.body;

  if (!subject || !summary) {
    return res.status(400).json({ error: "Missing fields" });
  }

  summaries.unshift({ id, subject, summary, timestamp });

  // Keep only last 100 summaries
  if (summaries.length > 100) summaries = summaries.slice(0, 100);

  console.log(`New summary saved: ${subject}`);
  res.json({ success: true });
});

// React fetches summaries here
app.get("/api/summaries", (req, res) => {
  res.json(summaries);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, "0.0.0.0", () => {
  console.log(` API running on http://localhost:${PORT}`);
});
