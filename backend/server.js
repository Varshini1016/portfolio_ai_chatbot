import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5050;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

async function openaiChat(messages, systemPrompt = null) {
  if (!OPENAI_API_KEY) {
    return { reply: "OPENAI_API_KEY not set on server. Using local mode." };
  }
  const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${OPENAI_API_KEY}`
  };
  const body = {
    model: "gpt-4o-mini",
    messages: [
      ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
      ...messages
    ],
    temperature: 0.3
  };
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers,
    body: JSON.stringify(body)
  });
  const data = await res.json();
  const reply = data?.choices?.[0]?.message?.content || "No response.";
  return { reply };
}

app.post("/api/chat", async (req, res) => {
  const messages = req.body.messages || [];
  try {
    const result = await openaiChat(messages, null);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: "Failed to call OpenAI", details: String(e) });
  }
});

app.post("/api/portfolio-chat", async (req, res) => {
  const messages = req.body.messages || [];
  const systemPrompt = `You are a helpful assistant that only answers about Varshini's portfolio.
If a question is unrelated, politely say you only answer portfolio-related queries.`;
  try {
    const result = await openaiChat(messages, systemPrompt);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: "Failed to call OpenAI", details: String(e) });
  }
});

app.get("/", (req, res) => res.send("Portfolio AI Chatbot Backend OK"));
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
