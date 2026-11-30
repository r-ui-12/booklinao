"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { describeNextBatch } from "./describeActions";

export default function DescribePanel({ missing }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function run() {
    setBusy(true);
    setMsg("");
    const t = { done: 0, lookup: 0, ai: 0, unknown: 0 };
    let finished = false;
    for (let i = 0; i < 80; i++) {
      const r = await describeNextBatch();
      if (!r.ok) {
        setMsg(r.message);
        break;
      }
      t.done += r.done;
      t.lookup += r.lookup;
      t.ai += r.ai;
      t.unknown += r.unknown;
      setMsg(`Processed ${t.done}… ${r.remaining} left`);
      if (r.remaining === 0 || r.done === 0) {
        finished = true;
        break;
      }
    }
    if (finished) {
      setMsg(
        `Done: ${t.lookup} real description(s) found, ${t.ai} written by AI, ${t.unknown} left blank because the AI didn't recognize them. Use the filter "AI descriptions: to review".`
      );
    }
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="mb-4 rounded border border-amber-200 bg-amber-50 p-3 text-sm text-black">
      <p className="font-semibold">{missing} book(s) have no description yet.</p>
      <p className="mb-2 text-xs text-gray-600">
        It looks up the real description by ISBN first. For the rest, AI writes a short one only if it recognizes the
        book, otherwise it leaves it blank. Please review the AI ones.
      </p>
      <button
        onClick={run}
        disabled={busy}
        className="rounded bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {busy ? "Working… keep this page open" : "Write descriptions"}
      </button>
      {msg && <p className="mt-2 text-xs font-semibold">{msg}</p>}
    </div>
  );
}