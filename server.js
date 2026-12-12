
const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

app.use(cors());
app.use(express.json({ limit: "15mb" }));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post("/chat", async (req, res) => {
  try {
    const { message, image, mimeType } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required" });
    }

    const parts = [{ text: message }];

    if (image) {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

      if (!allowedTypes.includes(mimeType)) {
        return res.status(400).json({
          error: "Only JPG, PNG and WEBP images are supported."
        });
      }

      parts.push({
        inlineData: {
          data: image,
          mimeType
        }
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      tools: [{ googleSearch: {} }]
    });

    const result = await model.generateContent(parts);
    const response = result.response;
    const candidate = response.candidates?.[0];
    const metadata = candidate?.groundingMetadata;

    const sources = (metadata?.groundingChunks || [])
      .filter(chunk => chunk.web?.uri)
      .map(chunk => ({
        title: chunk.web.title || "Web source",
        uri: chunk.web.uri
      }));

    const searchQueries = metadata?.webSearchQueries || [];

    res.json({
      reply: response.text(),
      sources,
      searchQueries
    });

  } catch (error) {
    console.error("AskNova Error:", error);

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
