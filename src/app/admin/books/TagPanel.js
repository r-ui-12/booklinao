"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { tagNextBatch } from "./tagActions";

export default function TagPanel({ untagged }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function run() {
    setBusy(true);
    setMsg("");
    let total = 0;
    let finished = false;
    for (let i = 0; i < 60; i++) {
      const r = await tagNextBatch();
      if (!r.ok) {
        setMsg(r.message);
        break;
      }
      total += r.done;
      setMsg(`Tagged ${total} book(s)… ${r.remaining} left`);
      if (r.remaining === 0 || r.done === 0) {
        finished = true;
        break;
      }
    }
    if (finished) setMsg(`Done: ${total} book(s) tagged. Use the filter "AI-tagged: to review" to check them.`);
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="mb-4 rounded border border-blue-200 bg-blue-50 p-3 text-sm text-black">
      <p className="font-semibold">{untagged} book(s) have no section yet.</p>
      <p className="mb-2 text-xs text-gray-600">
        AI can sort them from their title, author and details. Check its work afterwards and fix any mistakes.
      </p>
      <button
        onClick={run}
        disabled={busy}
        className="rounded bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {busy ? "Tagging… keep this page open" : "Tag with AI"}
      </button>
      {msg && <p className="mt-2 text-xs font-semibold">{msg}</p>}
    </div>
  );
}