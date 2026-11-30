"use client";

import { SECTIONS } from "@/lib/sections";

export default function SectionPicker({ value, onChange, name = "sections" }) {
  const toggle = (s) => onChange(value.includes(s) ? value.filter((x) => x !== s) : [...value, s]);
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      {SECTIONS.map((s) => (
        <label key={s} className="flex items-center gap-1.5 text-sm">
          <input type="checkbox" name={name} value={s} checked={value.includes(s)} onChange={() => toggle(s)} />
          {s}
        </label>
      ))}
    </div>
  );
}