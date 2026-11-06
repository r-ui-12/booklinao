"use client";

import { useActionState } from "react";
import { requestReset } from "./actions";

const input =
  "w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400";

export default function ForgotForm() {
  const [state, formAction, pending] = useActionState(requestReset, null);

  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
      <h1 className="mb-1 text-2xl font-bold text-black">Forgot your password?</h1>
      <p className="mb-6 text-sm text-gray-500">Enter your card number and the email on your account.</p>

      <form action={formAction} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-semibold text-black">Library card number</label>
          <input name="card" placeholder="BML-2026-0001" className={input} required />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-black">Email</label>
          <input name="email" type="email" className={input} required />
        </div>

        {state && (
          <p className={`text-sm font-semibold ${state.ok ? "text-green-600" : "text-red-600"}`}>{state.message}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-full bg-black py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Sending…" : "Email me a reset link"}
        </button>
      </form>
    </div>
  );
}