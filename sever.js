
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
  origin: "https://moralliesm-hash.github.io"
}));

app.use(express.json({ limit: "20kb" }));

app.get("/", (req, res) => {
  res.send("MILES AI brain is online!");
});

app.post("/chat", async (req, res) => {
  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        reply: "My AI connection is not configured yet."
      });
    }

    const message = String(req.body.message || "").trim();

    if (!message || message.length > 2000) {
      return res.status(400).json({
        reply: "Please send a shorter message."
      });
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content: "You are MILES AI, a friendly, helpful digital assistant. Give clear and useful answers."
            },
            {
              role: "user",
              content: message
            }
          ],
          temperature: 0.7
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("AI service error:", response.status);
      return res.status(502).json({
        reply: "My AI brain is temporarily unavailable. Please try again."
      });
    }

    res.json({
      reply: data.choices?.[0]?.message?.content ||
        "I couldn't generate a response."
    });

  } catch (error) {
    console.error("Server error:", error.message);
    res.status(500).json({
      reply: "Something went wrong. Please try again."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`MILES AI running on port ${PORT}`);
});
