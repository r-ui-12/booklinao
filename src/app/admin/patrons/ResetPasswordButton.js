"use client";

import { useActionState } from "react";
import { resetPatronPassword } from "./actions";

export default function ResetPasswordButton({ patronId, name }) {
  const [state, formAction, pending] = useActionState(resetPatronPassword.bind(null, patronId), null);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm(`Create a new temporary password for ${name}? Their old password will stop working.`)) {
          e.preventDefault();
        }
      }}
    >
      <button disabled={pending} className="underline disabled:opacity-50">
        {pending ? "Working…" : "Reset password"}
      </button>
      {state?.ok && (
        <p className="mt-1 text-xs">
          Temporary password:{" "}
          <span className="font-mono text-sm font-bold">{state.tempPassword}</span>
          <br />
          <span className="text-red-600">Shown once. Give it to the patron now.</span>
        </p>
      )}
      {state && !state.ok && <p className="mt-1 text-xs text-red-600">{state.message}</p>}
    </form>
  );
}