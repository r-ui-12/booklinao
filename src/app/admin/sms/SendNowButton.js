"use client";

import { useState, useTransition } from "react";
import { sendRemindersNow } from "./actions";

export default function SendNowButton() {
  const [msg, setMsg] = useState(null);
  const [pending, start] = useTransition();
  return (
    <div className="mb-4">
      <button
        disabled={pending}
        onClick={() => { setMsg(null); start(async () => setMsg(await sendRemindersNow())); }}
        className="rounded bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {pending ? "Sending…" : "Send reminders now"}
      </button>
      {msg && <p className={`mt-2 text-sm font-semibold ${msg.ok ? "text-green-600" : "text-red-600"}`}>{msg.message}</p>}
    </div>
  );
}