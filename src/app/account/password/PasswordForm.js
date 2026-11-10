"use client";
import { PASSWORD_HINT } from "@/lib/password";
import { useActionState } from "react";
import { changePassword } from "./actions";

const input =
  "w-full rounded border border-gray-300 px-3 py-2 text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400";

export default function PasswordForm() {
  const [state, formAction, pending] = useActionState(changePassword, null);

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-8 shadow-sm">
      <h1 className="mb-1 text-2xl font-bold text-black">Choose your password</h1>
      <p className="mb-6 text-sm text-gray-500">
        Enter the temporary password the librarian gave you, then pick a new one {PASSWORD_HINT}.
      </p>

      <form action={formAction} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-semibold text-black">Current (temporary) password</label>
          <input name="current" type="password" className={input} required />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-black">New password</label>
          <input name="next" type="password" className={input} required />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-black">Confirm new password</label>
          <input name="confirm" type="password" className={input} required />
        </div>

        {state?.message && <p className="text-sm font-semibold text-red-600">{state.message}</p>}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded bg-black py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save password"}
        </button>
      </form>
    </div>
  );
}