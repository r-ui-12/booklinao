"use client";

import { useActionState } from "react";
import { createStaff } from "./actions";
import { PASSWORD_HINT } from "@/lib/password";

const input =
  "w-full rounded border border-gray-300 px-3 py-2 text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400";
const label = "block text-sm font-semibold mb-1";

export default function StaffForm() {
  const [state, action, pending] = useActionState(createStaff, null);

  return (
    <form action={action} className="mb-8 grid gap-4 rounded-2xl border border-gray-200 p-5 sm:grid-cols-2">
      <h2 className="text-lg font-bold sm:col-span-2">Add a staff account</h2>
      <div>
        <label className={label} htmlFor="st-name">Full name</label>
        <input id="st-name" name="name" required className={input} />
      </div>
      <div>
        <label className={label} htmlFor="st-user">Username</label>
        <input id="st-user" name="username" required autoComplete="off" className={input} />
      </div>
      <div>
        <label className={label} htmlFor="st-pass">Temporary password</label>
        <input id="st-pass" name="password" type="password" required autoComplete="new-password" className={input} />
        <p className="mt-1 text-xs text-gray-500">{PASSWORD_HINT}</p>
      </div>
      <div>
        <label className={label} htmlFor="st-role">Role</label>
        <select id="st-role" name="role" className={input} defaultValue="Staff">
          <option value="Staff">Staff (daily desk work)</option>
          <option value="Admin">Admin (can also manage staff accounts)</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <button disabled={pending} className="rounded-full bg-black px-6 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {pending ? "Creating…" : "Create account"}
        </button>
        {state && (
          <p className={`mt-3 text-sm font-semibold ${state.ok ? "text-green-700" : "text-red-600"}`}>{state.message}</p>
        )}
      </div>
    </form>
  );
}