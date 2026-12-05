"use client";

import { useState, useTransition } from "react";
import { setPatronStatus, deletePatron } from "./actions";
import { askConfirm } from "@/lib/dialog";

export default function PatronStatusActions({ patronId, name, status }) {
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();

  const run = async (fn, confirmText) => {
    if (confirmText && !(await askConfirm(confirmText))) return;
    setMsg("");
    start(async () => {
      const r = await fn();
      if (r && !r.ok) setMsg(r.message);
    });
  };

  return (
    <div className="text-sm">
      {status === "Active" ? (
        <button
          disabled={pending}
          onClick={() => run(() => setPatronStatus(patronId, "Inactive"), `Deactivate ${name}? They won't be able to sign in or borrow. You can reactivate them later.`)}
          className="underline disabled:opacity-50"
        >
          Deactivate
        </button>
      ) : (
        <>
          <button disabled={pending} onClick={() => run(() => setPatronStatus(patronId, "Active"))} className="mr-3 underline disabled:opacity-50">
            Reactivate
          </button>
          <button
            disabled={pending}
            onClick={() => run(() => deletePatron(patronId), `Permanently delete ${name}? This cannot be undone.`)}
            className="text-red-600 underline disabled:opacity-50"
          >
            Delete permanently
          </button>
        </>
      )}
      {msg && <p className="mt-1 text-xs text-red-600">{msg}</p>}
    </div>
  );
}