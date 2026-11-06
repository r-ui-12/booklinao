"use client";

import Link from "next/link";
import { useActionState } from "react";
import Logo from "@/components/Logo";
import { login } from "./actions";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, null);

  return (
    <main className="bl-auth">
      <div className="bl-auth-card">
        <Logo href="/home" sub="Staff console" />
        <h1>Welcome back</h1>
        <p>Sign in to manage the catalog, circulation, and reports.</p>

        <form action={formAction}>
          <label>Username</label>
          <input name="username" autoComplete="username" required />
          <label>Password</label>
          <input name="password" type="password" autoComplete="current-password" required />

          {state?.message && <p className="bl-auth-error">{state.message}</p>}

          <button type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
        </form>

        <Link href="/home" className="bl-auth-back">← Back to the library site</Link>
      </div>
    </main>
  );
}