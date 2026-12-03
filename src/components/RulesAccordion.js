"use client";

import { useState } from "react";

export default function RulesAccordion({ groups }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ marginTop: 18 }}>
      <button type="button" className="bl-btn" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? "Hide all rules" : "Show all rules"}
      </button>
      {open && (
        <div style={{ display: "grid", gap: 16, marginTop: 18 }}>
          {groups.map((g) => (
            <div key={g.title} className="bl-step" style={{ animation: "bl-pop .5s cubic-bezier(.34,1.56,.64,1) both" }}>
              <h3>{g.title}</h3>
              <ul style={{ margin: "8px 0 0", paddingLeft: 18, display: "grid", gap: 6 }}>
                {g.items.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}