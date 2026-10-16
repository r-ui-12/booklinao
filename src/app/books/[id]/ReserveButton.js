"use client";

import { useActionState } from "react";
import { reserveBook } from "./actions";

export default function ReserveButton({ bookId, available }) {
  const [state, formAction, pending] = useActionState(reserveBook.bind(null, bookId), null);

  return (
    <form action={formAction} className="mt-5">
      {state && !state.ok && <p className="mb-2 text-sm font-semibold text-red-600">{state.message}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
      >
        {pending ? "Reserving…" : available ? "Reserve (hold a copy for me)" : "Join the waiting list"}
      </button>
    </form>
  );
}