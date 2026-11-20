"use client";

import { useEffect, useRef, useState } from "react";
import ChatText from "./ChatText";

const CHIPS = [
  "How do I reserve a book?",
  "What do I need to borrow a book?",
  "How does the search work?",
  "Where can I see my due dates?",
];

export default function GuideChat() {
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hi! I can show you around BookLinao. What would you like to know?" },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, busy]);

  async function send(text) {
    const t = (text ?? input).trim();
    if (!t || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: t }]);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "guide",
          message: t,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "bot", text: data.text }]);
    } catch {
      setMessages((m) => [...m, { role: "bot", text: "Sorry, I couldn't connect. Please try again." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bl-gchat">
      <div className="bl-gchat-body" ref={bodyRef}>
        {messages.map((m, i) => (
            <div key={i} className={"bl-gmsg " + (m.role === "user" ? "user" : "bot")}><ChatText text={m.text} /></div>
        ))}
        {busy && <p className="bl-gchat-wait">Thinking…</p>}
      </div>
      {messages.length <= 1 && (
        <div className="bl-gchat-chips">
          {CHIPS.map((c) => (
            <button key={c} type="button" onClick={() => send(c)}>{c}</button>
          ))}
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="bl-gchat-form">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask how to use the site…" />
        <button type="submit" disabled={busy}>Send</button>
      </form>
    </div>
  );
}