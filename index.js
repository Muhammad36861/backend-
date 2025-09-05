// index.js (Your Backend Server)
const express = require("express");
const axios = require("axios");
const app = express();
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

app.use(express.json());
app.use(cors());

// IMPORTANT: Set this in your Replit/Vercel secrets.
// The variable name must be GOOGLE_API_KEY.
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;

// A simple in-memory store for generated keys
const generatedKeys = {};

// Root URL to confirm the API is running
app.get("/", (req, res) => {
  res.status(200).send("API is running! 🚀");
});

// Endpoint to generate a simple key
app.post("/generate-key", (req, res) => {
  const newKey = uuidv4(); // Generate a unique key
  generatedKeys[newKey] = true;
  res.json({ apiKey: newKey });
});

// Endpoint to test a protected route
app.get("/data", (req, res) => {
  const apiKey = req.headers["x-api-key"];
  if (!apiKey || !generatedKeys[apiKey]) {
    return res.status(401).json({ error: "Unauthorized: Invalid API key." });
  }
  res.json({ message: "Access granted! Your key is valid." });
});

// Endpoint to get a response from Google AI
app.post("/api/generate", async (req, res) => {
  // Ensure the GOOGLE_API_KEY is actually set
  if (!GOOGLE_API_KEY) {
    return res.status(500).json({ error: "Google API key is not set." });
  }

  const userPrompt = req.body.prompt;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${GOOGLE_API_KEY}`;

  try {
    const response = await axios.post(url, {
      contents: [
        {
          parts: [{ text: userPrompt }],
        },
      ],
    });

    res.json(response.data);
  } catch (error) {
    if (error.response) {
      console.error("Google AI API response error:", error.response.data);
      res.status(error.response.status).json({
        error: "Failed to get a response from Google AI.",
        details: error.response.data,
      });
    } else if (error.request) {
      console.error("Google AI API request error:", error.request);
      res.status(500).json({
        error: "Failed to connect to Google AI API.",
      });
    } else {
      console.error("API call setup error:", error.message);
      res.status(500).json({
        error: "An unexpected error occurred during the API call.",
      });
    }
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${3000}`);
});
