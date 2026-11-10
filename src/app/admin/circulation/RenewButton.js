"use client";

import { useState, useTransition } from "react";
import { renewLoan } from "./actions";

export default function RenewButton({ loanId }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await renewLoan(loanId);
            setMsg(r.ok ? "" : r.message);
          })
        }
        className="mr-2 rounded border border-gray-400 px-3 py-1 text-xs font-semibold hover:bg-gray-100 disabled:opacity-50"
      >
        {pending ? "Renewing…" : "Renew"}
      </button>
      {msg && <span className="text-xs text-red-600">{msg}</span>}
    </>
  );
}