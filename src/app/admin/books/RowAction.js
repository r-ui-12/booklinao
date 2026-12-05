"use client";

import { useActionState } from "react";
import { archiveBook, restoreBook, deleteArchivedBook } from "./archiveActions";
import { guardSubmit } from "@/lib/dialog";

const ACTIONS = { archive: archiveBook, restore: restoreBook, remove: deleteArchivedBook };

export default function RowAction({ kind, bookId, label, confirmText, reasons }) {
  const [state, formAction, pending] = useActionState(ACTIONS[kind].bind(null, bookId), null);
  return (
    <form
      action={formAction}
      onSubmit={(e) => { if (confirmText) guardSubmit(e, confirmText); }}
      className="inline-flex flex-wrap items-center gap-2"
    >
      {reasons && (
        <select name="reason" className="rounded border border-gray-300 px-2 py-1 text-xs">
          {reasons.map((r) => <option key={r}>{r}</option>)}
        </select>
      )}
      <button disabled={pending} className={"underline disabled:opacity-50 " + (kind === "remove" ? "text-red-600" : "")}>
        {pending ? "…" : label}
      </button>
      {state && !state.ok && <span className="text-xs text-red-600">{state.message}</span>}
    </form>
  );
}