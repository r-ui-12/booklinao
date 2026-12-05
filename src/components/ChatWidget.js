"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ChatText from "./ChatText";
import { formatAuthors } from "@/lib/authors";

const CHIPS = ["What are your hours?", "How do I get a library card?", "Find a book about friendship"];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Magandang araw! I can help you find a book or answer questions about the library.",
      books: [],
    },
  ]);
  const bodyRef = useRef(null);
  const panelRef = useRef(null);
  const dragRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [shown, setShown] = useState(false);
  const [drag, setDrag] = useState(false);
  const [tilt, setTilt] = useState(0);

    // never let the panel end up off-screen (e.g. when the chat grows taller)
  useEffect(() => {
    if (!shown || !panelRef.current) return;
    const fit = () => {
      const el = panelRef.current;
      if (!el || dragRef.current) return;
      const r = el.getBoundingClientRect();
      let dx = 0, dy = 0;
      if (r.top < 12) dy = 12 - r.top;
      else if (r.bottom > window.innerHeight - 8) dy = window.innerHeight - 8 - r.bottom;
      if (r.left < 8) dx = 8 - r.left;
      else if (r.right > window.innerWidth - 8) dx = window.innerWidth - 8 - r.right;
      if (dx || dy) setPos((p) => ({ x: p.x + dx, y: p.y + dy }));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(panelRef.current);
    window.addEventListener("resize", fit);
    return () => { ro.disconnect(); window.removeEventListener("resize", fit); };
  }, [shown]);

  // keep the panel mounted for a moment so the close animation can play
  useEffect(() => {
    if (open) { setShown(true); return; }
    const t = setTimeout(() => setShown(false), 380);
    return () => clearTimeout(t);
  }, [open]);

  function onDragStart(e) {
    const inHead = e.target.closest(".bl-chat-head");
    if (e.target.closest("button, input, textarea, a")) return;
    if (!inHead && e.target.closest("p, li")) return;          // let people select message text
    if (!inHead && e.pointerType === "touch") return;          // keep touch scrolling in the chat
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(true);
    dragRef.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y };
  }
  function onDragMove(e) {
    const d = dragRef.current;
    if (!d || !panelRef.current) return;
    const r = panelRef.current.getBoundingClientRect();
    let x = d.ox + e.clientX - d.sx;
    let y = d.oy + e.clientY - d.sy;
    const nl = r.left + (x - pos.x), nt = r.top + (y - pos.y);
    if (nl < 8) x += 8 - nl;
    if (nl + r.width > window.innerWidth - 8) x -= nl + r.width - (window.innerWidth - 8);
    if (nt < 8) y += 8 - nt;
    if (nt + r.height > window.innerHeight - 8) y -= nt + r.height - (window.innerHeight - 8);
    setPos({ x, y });
    setTilt(Math.max(-7, Math.min(7, e.movementX * 0.35)));
  }
  function onDragEnd() { dragRef.current = null; setDrag(false); setTilt(0); }

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, open, busy]);

  async function send(text) {
    const t = (text ?? input).trim();
    if (!t || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: t, books: [] }]);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: t,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "bot", text: data.text, books: data.books ?? [] }]);
    } catch {
      setMessages((m) => [...m, { role: "bot", text: "Sorry, I couldn't connect. Please try again.", books: [] }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bl-chat">
      {shown && (
        <div
          ref={panelRef}
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
          style={{
            cursor: drag ? "grabbing" : "grab",
            transform: `translate(${pos.x}px, ${pos.y}px) scale(${drag ? 1.04 : 1}) rotate(${tilt}deg)`,
            transition: drag ? "transform .14s ease-out" : "transform .8s cubic-bezier(.34,2.2,.5,1)",
          }}
          className="fixed bottom-[88px] right-4 z-50 w-[min(380px,calc(100vw-2rem))]"
        >
        <div className={"bl-chat-panel flex max-h-[70vh] w-full flex-col overflow-hidden rounded-3xl text-black " + (open ? "is-in" : "is-out")}>
          <div
            style={{ touchAction: "none" }}
            className="bl-chat-head flex items-center justify-between bg-black px-5 py-4 text-white"
          >
            <div>
              <p className="text-sm font-bold">BookLinao Assistant</p>
              <p className="text-xs text-gray-400">Bolinao Municipal Library</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Minimize chat"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-lg leading-none hover:bg-white/25"
            >
              –
            </button>
          </div>

          <div ref={bodyRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === "user" ? "bg-black text-white" : "border border-gray-200 bg-white"
                  }`}
                >
                     <p className="whitespace-pre-line"><ChatText text={m.text} /></p>
                  {m.books?.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {m.books.map((b) => (
                        <Link
                          key={b.id}
                          href={`/books/${b.id}`}
                          className="block rounded-xl border border-gray-200 px-3 py-2 hover:bg-gray-50"
                        >
                          <span className="block text-sm font-semibold">{b.title}</span>
                          <span className="block text-xs text-gray-500">
                            {formatAuthors(b.author)} · {b.available ? "Available" : "Checked out"}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && <p className="text-xs text-gray-500">Thinking…</p>}
          </div>

          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 px-4 pt-3">
              {CHIPS.map((c) => (
                <button
                  key={c}
                  onClick={() => send(c)}
                  className="rounded-full border border-gray-300 px-3 py-1.5 text-xs font-semibold hover:bg-gray-100"
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex gap-2 p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a book or the library…"
              className="flex-1 rounded-full border border-gray-300 px-4 py-2 text-sm text-black focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
        <style>{`
          .bl-chat-panel{transform-origin:100% 100%;border:0;
            background:linear-gradient(160deg,color-mix(in srgb,var(--surface,#fff) 70%,transparent),color-mix(in srgb,var(--surface,#fff) 48%,transparent));
            -webkit-backdrop-filter:blur(22px) saturate(185%);backdrop-filter:blur(22px) saturate(185%);
            box-shadow:inset 0 0 0 .75px rgba(255,255,255,.5),inset 1.5px 2px 2px -1px rgba(255,255,255,.7),inset -1px -1.5px 2px -1px rgba(255,255,255,.25),0 30px 70px -22px rgba(10,30,90,.6)}
          .bl-chat-panel.is-in{animation:bl-chat-in .75s cubic-bezier(.34,1.7,.5,1) both}
          .bl-chat-panel.is-out{animation:bl-chat-out .36s cubic-bezier(.6,-.3,.7,.2) forwards;pointer-events:none}
          @keyframes bl-chat-in{from{opacity:0;transform:scale(.4) translateY(40px)}}
          @keyframes bl-chat-out{to{opacity:0;transform:scale(.4) translateY(40px)}}
          .bl-chat .bl-chat-panel .bl-chat-head{background:linear-gradient(135deg,color-mix(in srgb,var(--primary,#2563eb) 80%,transparent),color-mix(in srgb,var(--primary,#2563eb) 55%,transparent));color:var(--on-primary,#fff)}
          .bl-chat .bl-chat-panel .bg-white{background:color-mix(in srgb,var(--surface,#fff) 68%,transparent)}
          .bl-chat-panel button,.bl-chat-panel a{cursor:pointer}
          .bl-chat-panel p,.bl-chat-panel input{cursor:text}
          .bl-chat .bl-chat-panel input{background:color-mix(in srgb,var(--surface,#fff) 70%,transparent)}
        `}</style>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close assistant" : "Open library assistant"}
        className="fixed bottom-[26px] right-[76px] z-50 flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black text-xl text-white shadow-lg hover:scale-105 sm:right-[84px]"
      >
        {open ? "✕" : "💬"}
      </button>
    </div>
  );
}