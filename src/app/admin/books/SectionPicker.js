"use client";

import { SECTIONS } from "@/lib/sections";

export default function SectionPicker({ value, onChange, name = "sections" }) {
  const toggle = (s) => onChange(value.includes(s) ? value.filter((x) => x !== s) : [...value, s]);
  return (
    <div className="flex flex-wrap gap-2">
      {SECTIONS.map((s) => {
        const on = value.includes(s);
        return (
          <label
            key={s}
            className={
              "cursor-pointer select-none rounded-full border px-3 py-1 text-xs font-semibold " +
              (on ? "border-black bg-black text-white" : "border-gray-300 bg-white text-gray-700")
            }
          >
            <input type="checkbox" name={name} value={s} checked={on} onChange={() => toggle(s)} className="sr-only" />
            {on ? "✓ " : ""}{s}
          </label>
        );
      })}
    </div>
  );
}