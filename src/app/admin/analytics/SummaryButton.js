"use client";

import { useState } from "react";
import { summarize } from "./actions";

export default function SummaryButton() {
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState(null);

  async function run() {
    setBusy(true);
    setOut(await summarize());
    setBusy(false);
  }

  return (
    <div>
      <button onClick={run} disabled={busy} className="rounded-full bg-black px-5 py-2 text-sm font-semibold text-white disabled:opacity-50">
        {busy ? "Writing…" : "✨ Generate briefing"}
      </button>
      {out && (
        <div className="mt-3 rounded-2xl border border-gray-200 p-4 text-sm">
          <p className="whitespace-pre-line">{out.text ?? out.message}</p>
          <p className="mt-2 text-xs text-gray-500">{out.ai ? "Written by AI from the numbers above." : "Plain summary (AI unavailable)."}</p>
        </div>
      )}
    </div>
  );
}