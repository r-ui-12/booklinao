"use client";

import { useState } from "react";

const ID_TYPES = [
  "Philippine National ID (PhilSys)", "Driver's License", "Passport", "UMID", "Voter's ID",
  "Postal ID", "PRC ID", "School ID", "Senior Citizen ID", "Barangay ID", "Other government ID",
];
const input =
  "w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400";
const label = "mb-1 block text-sm font-semibold text-black";

export default function RegisterForm() {
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState(null);

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const body = Object.fromEntries(fd.entries());
    body.consent = fd.get("consent") === "on";
    setBusy(true);
    setState(null);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.message || "Something went wrong. Please try again.");
      form.reset();
      setState({ ok: true });
    } catch (err) {
      setState({ ok: false, message: err.message });
    } finally {
      setBusy(false);
    }
  }

  if (state?.ok) {
    return (
      <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <h1 className="mb-2 text-2xl font-bold text-black">Check your email</h1>
        <p className="text-sm text-gray-500">
          We sent your card number and a link to set your password. Open it to activate your account.
          To borrow books, bring your original valid ID to the library desk so the librarian can verify it.
          You will leave the ID at the desk while you have the books.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-black">Get a library card</h1>
      <p className="text-sm text-gray-500">
        Register online in a minute. You can reserve a book right away. To borrow, the librarian first checks your original ID at the desk, and you leave it there while you have the book.
      </p>

      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div><label className={label}>Full name</label><input name="full_name" className={input} required /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={label}>Email</label><input name="email" type="email" className={input} required /></div>
        <div><label className={label}>Mobile number</label><input name="contact_number" placeholder="09171234567" className={input} required /></div>
      </div>
      <div><label className={label}>Address</label><input name="address" className={input} required /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label}>ID you will bring</label>
          <select name="id_type" className={input} required defaultValue="">
            <option value="" disabled>Select…</option>
            {ID_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div><label className={label}>ID number</label><input name="id_number" className={input} required /></div>
      </div>
      <label className="flex gap-2 text-xs text-gray-500">
        <input name="consent" type="checkbox" required />
        <span>I agree that BookLinao may keep these details to manage my library account.</span>
      </label>

      {state && !state.ok && <p className="text-sm font-semibold text-red-600">{state.message}</p>}

      <button type="submit" disabled={busy} className="w-full rounded-full bg-black py-2.5 text-sm font-semibold text-white disabled:opacity-50">
        {busy ? "Creating…" : "Create my account"}
      </button>
    </form>
  );
}