"use client";

import { useActionState } from "react";
import { deleteBook } from "./actions";

export default function DeleteButton({ bookId, title }) {
  const [state, formAction, pending] = useActionState(deleteBook.bind(null, bookId), null);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm(`Delete "${title}"? This cannot be undone.`)) e.preventDefault();
      }}
      className="inline"
    >
      <button disabled={pending} className="text-red-600 underline disabled:opacity-50">
        {pending ? "Deleting…" : "Delete"}
      </button>
      {state && !state.ok && <span className="ml-2 text-xs text-red-600">{state.message}</span>}
    </form>
  );
}