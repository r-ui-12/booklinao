"use client";

import { useActionState } from "react";
import { returnLoan } from "./actions";
import { guardSubmit } from "@/lib/dialog";

export default function ReturnButton({ loanId, title }) {
  const [state, formAction, pending] = useActionState(returnLoan.bind(null, loanId), null);

  return (
    <form
      action={formAction}
      onSubmit={(e) => guardSubmit(e, `Mark "${title}" as returned?`)}
      className="inline"
    >
      <button disabled={pending} className="underline disabled:opacity-50">
        {pending ? "Saving…" : "Mark returned"}
      </button>
      {state && !state.ok && <span className="ml-2 text-xs text-red-600">{state.message}</span>}
    </form>
  );
}