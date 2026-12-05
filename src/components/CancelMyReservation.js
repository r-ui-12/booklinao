"use client";

import { useState, useTransition } from "react";
import { cancelMyReservation } from "@/app/account/actions";
import { askConfirm } from "@/lib/dialog";

export default function CancelMyReservation({ reservationId, title }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const onClick = async () => {
    if (!(await askConfirm(`Cancel your reservation for "${title}"?`))) return;
    setError("");
    startTransition(async () => {
      const res = await cancelMyReservation(reservationId);
      if (!res.ok) setError(res.message);
    });
  };

  return (
    <span>
      <button onClick={onClick} disabled={pending} className="text-sm font-semibold text-red-600 underline disabled:opacity-50">
        {pending ? "Cancelling…" : "Cancel reservation"}
      </button>
      {error && <span className="ml-2 text-xs text-red-600">{error}</span>}
    </span>
  );
}