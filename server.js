
const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const model = genAI.getGenerativeModel({
     model: "gemini-3.5-flash-lite"
    });

    const result = await model.generateContent(message);

    res.json({
      reply: result.response.text()
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "AI is temporarily unavailable."
    });
  }
});

app.get("/", (req, res) => {
  res.send("AskNova AI Backend is running!");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`AskNova AI running on port ${PORT}`);
});
