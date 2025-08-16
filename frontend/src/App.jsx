import React, { useState } from "react";
import { portfolio } from "./portfolio";
import { answerFromLocal } from "./matcher";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5050";

function Message({ role, content }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} w-full`}>
      <div className={`max-w-[80%] rounded-2xl px-4 py-2 my-1 shadow
        ${isUser ? "bg-blue-600 text-white" : "bg-white border"}`}>
        {content}
      </div>
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm your Portfolio AI. Ask me about Varshini's skills, projects, or contact." },
  ]);
  const [input, setInput] = useState("");
  const [portfolioOnly, setPortfolioOnly] = useState(true);
  const [loading, setLoading] = useState(false);

  const send = async () => {
    const text = input.trim();
    if (!text) return;
    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput("");
    setLoading(true);

    try {
      // Offline first: try local answer if portfolioOnly
      if (portfolioOnly) {
        const local = answerFromLocal(text, portfolio);
        if (local) {
          setMessages((m) => [...m, { role: "assistant", content: local }]);
          setLoading(false);
          return;
        }
      }

      // Call backend
      const route = portfolioOnly ? "/api/portfolio-chat" : "/api/chat";
      const res = await fetch(`${API_BASE}${route}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messages.concat({ role: "user", content: text }).slice(-12),
        }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "assistant", content: data.reply || "Sorry, I couldn't get a response." }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: "Backend not available. Try portfolio-only questions." }]);
    } finally {
      setLoading(false);
    }
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="font-semibold text-lg">Portfolio AI Chatbot</h1>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={portfolioOnly} onChange={e => setPortfolioOnly(e.target.checked)} />
            Portfolio-only
          </label>
        </div>
      </header>

      <main className="flex-1">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="bg-gray-100 border rounded-2xl p-3 h-[70vh] overflow-y-auto">
            {messages.map((m, i) => <Message key={i} role={m.role} content={m.content} />)}
            {loading && <div className="text-sm text-gray-500 px-2 py-1">Thinking…</div>}
          </div>

          <div className="mt-3 flex gap-2">
            <textarea
              className="flex-1 border rounded-xl p-3 bg-white"
              rows={2}
              placeholder="Ask something…"
              onKeyDown={onKey}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              className="px-4 py-2 rounded-xl bg-blue-600 text-white disabled:opacity-60"
              onClick={send}
              disabled={loading}
            >
              Send
            </button>
          </div>

          <p className="text-xs text-gray-500 mt-2">
            Tip: In Portfolio-only mode, simple questions like "skills", "projects", "email" are answered offline.
          </p>
        </div>
      </main>

      <footer className="text-center text-xs text-gray-500 py-4">© 2025 Varshini</footer>
    </div>
  );
}
