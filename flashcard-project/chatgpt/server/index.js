
import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/api/flashcards", async (req, res) => {
  try {
    const { topic } = req.body;

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return res.status(400).json({
        error: "Please enter a valid study topic.",
      });
    }

    if (topic.length > 200) {
      return res.status(400).json({
        error: "Topic must be 200 characters or fewer.",
      });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are an expert study assistant.
Generate exactly 5 educational flashcards about the
user's topic.

Each card must have:
- question: A clear, concise study question.
- answer: An accurate, helpful explanation.

Return valid JSON in this format:
{
  "flashcards": [
    {
      "question": "Question here",
      "answer": "Answer here"
    }
  ]
}

Make the cards progressively challenging.
Avoid duplicate questions.
Keep answers informative but concise.
Return exactly 5 flashcards.`,
        },
        {
          role: "user",
          content: `Create 5 study flashcards about: ${topic.trim()}`,
        },
      ],
    });

    const content = completion.choices[0].message.content;

    const result = JSON.parse(content);

    if (
      !Array.isArray(result.flashcards) ||
      result.flashcards.length !== 5 ||
      result.flashcards.some(
        (card) =>
          typeof card.question !== "string" ||
          typeof card.answer !== "string"
      )
    ) {
      throw new Error("Invalid flashcard response from AI.");
    }

    res.json(result);
  } catch (error) {
    console.error("Flashcard generation error:", error);

    res.status(500).json({
      error: "Unable to generate flashcards. Please try again.",
    });
  }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`API server running on port ${PORT}`);
});
