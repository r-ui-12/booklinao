"use client";

import { useState, useTransition } from "react";
import { resetStaffPassword, setStaffActive } from "./actions";
import { askConfirm, askPrompt } from "@/lib/dialog";

export default function StaffRowActions({ staffId, active, isSelf }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");

  const run = (fn) => start(async () => { const r = await fn(); setMsg(r.message); });

  return (
    <span className="inline-flex items-center gap-2">
      <button
        disabled={pending}
        className="rounded-full border border-gray-300 px-3 py-1 text-xs font-semibold"
        onClick={async () => {
          const pw = await askPrompt("Enter a new temporary password for this account:", { title: "Reset password" });
          if (pw) run(() => resetStaffPassword(staffId, pw));
        }}
      >
        Reset password
      </button>
      {!isSelf && (
        <button
          disabled={pending}
          className="rounded-full border border-gray-300 px-3 py-1 text-xs font-semibold"
          onClick={async () => {
            if (active && !(await askConfirm("Deactivate this account? They will no longer be able to sign in."))) return;
            run(() => setStaffActive(staffId, !active));
          }}
        >
          {active ? "Deactivate" : "Reactivate"}
        </button>
      )}
      {msg && <span className="text-xs text-gray-500">{msg}</span>}
    </span>
  );
}