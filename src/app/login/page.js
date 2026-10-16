"use client";

import { useActionState } from "react";
import { login } from "./actions";

const input =
  "w-full rounded border border-gray-300 px-3 py-2 text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, null);

  return (
    <main className="mx-auto mt-24 max-w-sm rounded-lg border border-gray-200 p-8 shadow-sm">
      <h1 className="text-2xl font-bold mb-1">Staff Sign In</h1>
      <p className="text-sm text-gray-500 mb-6">BookLinao · Bolinao Municipal Library</p>

      <form action={formAction} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-1">Username</label>
          <input name="username" className={input} autoComplete="username" required />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Password</label>
          <input name="password" type="password" className={input} autoComplete="current-password" required />
        </div>

        {state?.message && <p className="text-sm font-semibold text-red-600">{state.message}</p>}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded bg-black py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}