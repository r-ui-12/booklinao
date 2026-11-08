"use client";

import { useActionState } from "react";
import { patronLogin } from "./actions";

const input =
  "w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400";

export default function SignInForm() {
  const [state, formAction, pending] = useActionState(patronLogin, null);

  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
      <h1 className="mb-1 text-2xl font-bold text-black">Sign in</h1>
      <p className="mb-6 text-sm text-gray-500">Use your library card number and password.</p>

      <form action={formAction} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-semibold text-black">Library card number</label>
          <input name="card" placeholder="BML-2026-0001" className={input} autoComplete="username" required />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-black">Password</label>
          <input name="password" type="password" className={input} autoComplete="current-password" required />
        </div>

        {state?.message && <p className="text-sm font-semibold text-red-600">{state.message}</p>}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-full bg-black py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      {/* Single, non-repeated Forgot Password footer */}
      <p className="mt-5 text-xs text-gray-500">
          <a href="/forgot-password" className="font-semibold underline">Forgot your password?</a> Or ask the librarian to reset it at the front desk.
      </p>

      {/* Correctly points to the registration page */}
      <div className="mt-6 border-t border-gray-100 pt-4 text-center">
        <p className="text-xs text-gray-600 mb-2">New to the library and need an account?</p>
        <a
          href="/register" 
          className="inline-block w-full rounded-full border border-black py-2 text-center text-xs font-semibold text-black hover:bg-gray-50 transition-colors"
        >
          Get a Library Card
        </a>
      </div>
    </div>
  );
}