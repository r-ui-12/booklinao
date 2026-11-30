"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { setSections } from "./bulkActions";
import { SECTIONS } from "@/lib/sections";

const btn = "rounded border border-gray-300 bg-white px-3 py-1 font-semibold text-black disabled:opacity-40";

export default function BulkBar() {
  const [state, formAction, pending] = useActionState(setSections, null);
  const [count, setCount] = useState(0);
  const router = useRouter();
  const allRef = useRef(null);

  const countTicked = () => document.querySelectorAll('input[name="ids"]:checked').length;

  useEffect(() => {
    const t = setInterval(() => setCount(countTicked()), 400);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (state?.ok) {
      document.querySelectorAll('input[name="ids"]').forEach((c) => (c.checked = false));
      if (allRef.current) allRef.current.checked = false;
      setCount(0);
      router.replace("/admin/books");
    }
  }, [state, router]);

  return (
    <form id="bulk-form" action={formAction} className="mb-3 rounded border border-gray-200 p-3 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2">
          <input
            ref={allRef}
            type="checkbox"
            onChange={(e) => {
              document.querySelectorAll('input[name="ids"]').forEach((c) => (c.checked = e.target.checked));
              setCount(countTicked());
            }}
          />
          Select all shown
        </label>
        <span className="text-gray-500">{count} ticked</span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <select name="section" className="rounded border border-gray-300 bg-white px-2 py-1 text-black">
          {SECTIONS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button name="mode" value="set" disabled={pending || !count} className={btn}>Set as only section</button>
        <button name="mode" value="add" disabled={pending || !count} className={btn}>Add to section</button>
        <button name="mode" value="remove" disabled={pending || !count} className={btn}>Remove from section</button>
        <button name="mode" value="confirm" disabled={pending || !count} className={btn + " ml-2"}>✓ Mark tags as correct</button>
        <button name="mode" value="confirmdesc" disabled={pending || !count} className={btn}>✓ Descriptions correct</button>
      </div>

      <p className="mt-2 text-xs text-gray-500">
        Tick books, pick a section, then press an action. &quot;Mark tags as correct&quot; keeps their sections as they are and
        removes the AI badge.
      </p>
      {state && <p className={`mt-1 text-xs font-semibold ${state.ok ? "text-green-600" : "text-red-600"}`}>{state.message}</p>}
    </form>
  );
}