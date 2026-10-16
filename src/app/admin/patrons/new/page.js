"use client";

import { useActionState, useEffect, useState } from "react";
import { registerPatron } from "../actions";

const empty = {
  full_name: "", contact_number: "", email: "", address: "", id_type: "", id_number: "",
};

const input =
  "w-full rounded border border-gray-300 px-3 py-2 text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400";
const label = "block text-sm font-semibold mb-1";

const ID_TYPES = [
  "Philippine National ID (PhilSys)",
  "Driver's License",
  "Passport",
  "UMID",
  "Voter's ID",
  "Postal ID",
  "PRC ID",
  "School ID",
  "Senior Citizen ID",
  "Barangay ID",
  "Other government ID",
];

export default function NewPatronPage() {
  const [form, setForm] = useState(empty);
  const [state, formAction, pending] = useActionState(registerPatron, null);

  useEffect(() => {
    if (state?.ok) setForm(empty);
  }, [state]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-bold mb-1">Register a Patron</h1>
      <p className="text-sm text-gray-500 mb-6">
        Check the person&apos;s physical ID first, then enter the details exactly as shown on it.
      </p>

      {state?.ok && (
        <div className="mb-6 rounded border border-green-300 bg-green-50 p-4">
          <p className="text-sm font-semibold text-green-700">{state.message}</p>

          <p className="mt-3 text-xs text-gray-600">Library card number:</p>
          <p className="text-2xl font-bold tracking-wider">{state.card}</p>

          <p className="mt-3 text-xs text-gray-600">Temporary password:</p>
          <p className="font-mono text-2xl font-bold tracking-wider">{state.tempPassword}</p>

          <p className="mt-3 text-xs font-semibold text-red-600">
            Write these down and give them to the patron now. The password is shown only once.
            The patron will choose their own password the first time they sign in.
          </p>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div>
          <label className={label}>Full name *</label>
          <input name="full_name" value={form.full_name} onChange={set("full_name")} className={input} required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Mobile number *</label>
            <input name="contact_number" value={form.contact_number} onChange={set("contact_number")} placeholder="09171234567" className={input} required />
          </div>
          <div>
            <label className={label}>Email *</label>
            <input name="email" type="email" value={form.email} onChange={set("email")} className={input} required />
          </div>
        </div>

        <div>
          <label className={label}>Address *</label>
          <input name="address" value={form.address} onChange={set("address")} className={input} required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>ID type presented *</label>
            <select name="id_type" value={form.id_type} onChange={set("id_type")} className={input} required>
              <option value="">Select…</option>
              {ID_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>ID number *</label>
            <input name="id_number" value={form.id_number} onChange={set("id_number")} className={input} required />
          </div>
        </div>

        {state && !state.ok && <p className="text-sm font-semibold text-red-600">{state.message}</p>}

        <button
          type="submit"
          disabled={pending}
          className="rounded bg-black px-6 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Saving…" : "Create library card"}
        </button>
      </form>
    </main>
  );
}