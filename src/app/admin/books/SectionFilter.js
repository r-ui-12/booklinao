"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SECTIONS } from "@/lib/sections";

export default function SectionFilter({ section }) {
  const router = useRouter();
  const [v, setV] = useState(section);
  useEffect(() => setV(section), [section]);

  return (
    <select
      value={v}
      onChange={(e) => {
        const next = e.target.value;
        setV(next);
        const q = e.target.form?.elements?.q?.value?.trim() ?? "";
        const p = new URLSearchParams();
        if (q) p.set("q", q);
        if (next) p.set("section", next);
        const s = p.toString();
        router.push(`/admin/books${s ? `?${s}` : ""}`);
      }}
      className="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-black"
    >
      <option value="">All sections</option>
      <option value="_ai">AI-tagged: to review</option>
      <option value="_untagged">Not tagged yet</option>
      <option value="_dai">AI descriptions: to review</option>
      {SECTIONS.map((s) => <option key={s}>{s}</option>)}
    </select>
  );
}