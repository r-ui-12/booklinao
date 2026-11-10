"use client";
import { PASSWORD_HINT } from "@/lib/password";
import Link from "next/link";
import { useActionState } from "react";
import { resetPassword } from "./actions";

const input =
  "w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400";

export default function ResetForm({ token }) {
  const [state, formAction, pending] = useActionState(resetPassword.bind(null, token), null);

  if (state?.ok) {
    return (
      <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <p className="mb-4 text-sm font-semibold text-green-600">{state.message}</p>
        <Link href="/signin" className="rounded-full bg-black px-6 py-2.5 text-sm font-semibold text-white">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
      <h1 className="mb-1 text-2xl font-bold text-black">Choose a new password</h1>
      <p className="mb-6 text-sm text-gray-500">{PASSWORD_HINT}</p>

      <form action={formAction} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-semibold text-black">New password</label>
          <input name="next" type="password" className={input} required />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-black">Confirm new password</label>
          <input name="confirm" type="password" className={input} required />
        </div>

        {state && !state.ok && <p className="text-sm font-semibold text-red-600">{state.message}</p>}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-full bg-black py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save password"}
        </button>
      </form>
    </div>
  );
}