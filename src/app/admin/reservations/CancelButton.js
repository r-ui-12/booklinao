"use client";

import { useActionState } from "react";
import { cancelReservation } from "./actions";
import { guardSubmit } from "@/lib/dialog";

export default function CancelButton({ reservationId, title }) {
  const [state, formAction, pending] = useActionState(cancelReservation.bind(null, reservationId), null);

  return (
    <form
      action={formAction}
      onSubmit={(e) => guardSubmit(e, `Cancel this reservation for "${title}"?`)}
      className="inline"
    >
      <button disabled={pending} className="text-red-600 underline disabled:opacity-50">
        {pending ? "Cancelling…" : "Cancel"}
      </button>
      {state && !state.ok && <span className="ml-2 text-xs text-red-600">{state.message}</span>}
    </form>
  );
}