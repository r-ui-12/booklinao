"use client";

import { useEffect, useState } from "react";

function applyTheme(pref) {
  const dark = pref === "dark" || (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.dataset.themePref = pref;
}

const OPTIONS = [
  ["system", "System"],
  ["light", "Light"],
  ["dark", "Dark"],
];

export default function AppearanceSwitch() {
  const [pref, setPref] = useState("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { setPref(localStorage.getItem("bl-theme") || "light"); } catch {}
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => cancelAnimationFrame(id);
  }, []);

  function choose(next) {
    setPref(next);
    try { localStorage.setItem("bl-theme", next); } catch {}
    applyTheme(next);
  }

  const idx = Math.max(0, OPTIONS.findIndex(([v]) => v === pref));

  return (
    <div className="bl-seg-wrap">
      <p className="bl-side-group">Appearance</p>
      <div className="bl-seg" role="radiogroup" aria-label="Appearance">
        <span className={"bl-seg-pill" + (ready ? "" : " bl-seg-pill-init")} style={{ transform: `translateX(calc(${idx} * (100% + 2px)))` }} />
        {OPTIONS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={pref === value}
            className={"bl-seg-btn" + (pref === value ? " on" : "")}
            onClick={() => choose(value)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}