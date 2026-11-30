"use client";

import { useActionState } from "react";
import { setSections } from "./bulkActions";
import { SECTIONS } from "@/lib/sections";

export default function BulkBar() {
  const [state, formAction, pending] = useActionState(setSections, null);
  return (
    <form id="bulk-form" action={formAction} className="mb-3 flex flex-wrap items-center gap-3 rounded border border-gray-200 p-3 text-sm">
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          onChange={(e) => document.querySelectorAll('input[name="ids"]').forEach((c) => (c.checked = e.target.checked))}
        />
        Select all shown
      </label>
      <select name="section" className="rounded border border-gray-300 bg-white px-2 py-1 text-black">
        {SECTIONS.map((s) => <option key={s}>{s}</option>)}
      </select>
      <button disabled={pending} className="rounded bg-black px-3 py-1 font-semibold text-white disabled:opacity-50">
        {pending ? "Saving…" : "Move ticked books to this section"}
      </button>
      {state && <span className={state.ok ? "text-green-600" : "text-red-600"}>{state.message}</span>}
    </form>
  );
}