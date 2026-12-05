"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n) => String(n).padStart(2, "0");
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return { y, m, d }; };
const dow = (s) => new Date(`${s}T00:00:00Z`).getUTCDay();
const diff = (a, b) => Math.round((new Date(`${b}T00:00:00Z`) - new Date(`${a}T00:00:00Z`)) / 864e5);

// today: "YYYY-MM-DD" (Manila). dues: { "YYYY-MM-DD": number of books due that day }
export default function MiniCalendar({ today, dues = {} }) {
  const t = parse(today);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ y: t.y, m: t.m });
  const [sel, setSel] = useState(null);
  const [pos, setPos] = useState({ top: 0, right: 0 });
  const chip = useRef(null);
  const pop = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (!chip.current?.contains(e.target) && !pop.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); window.removeEventListener("keydown", onKey); };
  }, [open]);

  const keys = Object.keys(dues).sort();
  const soon = keys.find((d) => diff(today, d) <= 3);
  const overdue = soon && diff(today, soon) < 0;
  const shown = parse(soon ?? today);
  const shownKey = soon ?? today;

  function toggle() {
    if (!open && chip.current) {
      const r = chip.current.getBoundingClientRect();
      setPos({ top: r.bottom + 12, right: Math.max(12, window.innerWidth - r.right) });
      setView({ y: t.y, m: t.m });
      setSel(null);
    }
    setOpen((o) => !o);
  }

  const first = dow(`${view.y}-${pad(view.m)}-01`);
  const days = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const key = (d) => `${view.y}-${pad(view.m)}-${pad(d)}`;
  const move = (n) => setView((v) => { const m = v.m + n; return m < 1 ? { y: v.y - 1, m: 12 } : m > 12 ? { y: v.y + 1, m: 1 } : { y: v.y, m }; });
  const info = (k) => {
    const bits = [];
    if (k === today) bits.push("Today");
    if (dues[k]) bits.push(`${dues[k]} book${dues[k] === 1 ? "" : "s"} ${k < today ? "overdue" : "due"}`);
    return bits.join(" · ");
  };
  const selInfo = sel && info(sel);

  return (
    <div className="bl-mc-wrap">
      <button ref={chip} type="button" className={"bl-mc-chip" + (soon ? " alert" : "")} onClick={toggle} aria-expanded={open}
        data-tip={soon ? (overdue ? "A book is overdue. Open calendar" : "A book is due soon. Open calendar") : "Open calendar"}>
        <span className="bl-mc-top">{soon ? (overdue ? "Overdue" : "Due") : WD[dow(today)]}</span>
        <span className="bl-mc-day">{pad(shown.d)}</span>
        <span className="bl-mc-sub">{soon ? WD[dow(shownKey)] : MN[t.m - 1].slice(0, 3)}</span>
        {soon && <i className="bl-mc-dot" />}
      </button>

      {open && typeof document !== "undefined" && createPortal(
        <div ref={pop} className="bl-mc-pop" style={{ top: pos.top, right: pos.right }} role="dialog" aria-label="Calendar">
          <div className="bl-mc-head">
            <button type="button" onClick={() => move(-1)} aria-label="Previous month">‹</button>
            <b>{MN[view.m - 1]} {view.y}</b>
            <button type="button" onClick={() => move(1)} aria-label="Next month">›</button>
          </div>
          <div className="bl-mc-grid">
            {WD.map((w) => <span key={w} className="bl-mc-w">{w[0]}</span>)}
            {cells.map((d, i) => d === null ? <span key={"e" + i} /> : (
              <button key={d} type="button" onClick={() => setSel(key(d))}
                className={"bl-mc-d" + (key(d) === today ? " today" : "") + (dues[key(d)] ? (key(d) < today ? " late" : " due") : "") + (sel === key(d) ? " sel" : "")}>
                {d}
              </button>
            ))}
          </div>
          <p className="bl-mc-note">{selInfo || (keys.length ? "Red days are when your books are due." : "No books due. Enjoy your reading!")}</p>
        </div>,
        document.body
      )}

      <style>{`
        .bl-mc-wrap{position:absolute;top:18px;right:22px;z-index:6}
        @media (max-width:600px){.bl-mc-wrap{top:12px;right:14px}}
        .bl-mc-chip{position:relative;width:86px;height:92px;padding:0;border-radius:28px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:pointer;
          color:var(--hero-text,#0f2347);border:0;background:rgba(255,255,255,.07);
          -webkit-backdrop-filter:blur(5px) saturate(190%) brightness(1.08);backdrop-filter:blur(5px) saturate(190%) brightness(1.08);
          box-shadow:inset 0 0 0 .5px rgba(255,255,255,.7),inset 1.5px 2px 2px -1px rgba(255,255,255,.95),inset -1px -1.5px 2px -1px rgba(255,255,255,.4),0 0 26px -4px rgba(59,130,246,.65),0 14px 28px -14px rgba(15,30,70,.5);
          animation:bl-mc-glow 3s ease-in-out infinite;
          transition:transform .7s cubic-bezier(.34,2.2,.5,1)}
        .bl-mc-chip:hover{transform:scale(1.1) rotate(-2deg)}
        .bl-mc-chip:active{transform:scale(.92,1.06)}
        .bl-mc-top{font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;opacity:.85}
        .bl-mc-day{font:800 40px/1 var(--font-head),system-ui,sans-serif;letter-spacing:-.04em;text-shadow:0 0 14px rgba(59,130,246,.75),0 0 30px rgba(59,130,246,.45)}
        .bl-mc-sub{font-size:12px;font-weight:700;opacity:.75}
        .bl-mc-chip.alert{box-shadow:inset 0 0 0 .5px rgba(255,255,255,.7),inset 1.5px 2px 2px -1px rgba(255,255,255,.95),inset -1px -1.5px 2px -1px rgba(255,255,255,.4),0 0 28px -2px rgba(239,68,68,.7),0 14px 28px -14px rgba(15,30,70,.5)}
        .bl-mc-chip.alert .bl-mc-top{color:#dc2626;opacity:1}
        .bl-mc-chip.alert .bl-mc-day{text-shadow:0 0 14px rgba(239,68,68,.8),0 0 30px rgba(239,68,68,.5)}
        @keyframes bl-mc-glow{50%{filter:brightness(1.12) drop-shadow(0 0 8px rgba(59,130,246,.45))}}
        @media (max-width:600px){.bl-mc-chip{width:74px;height:80px;border-radius:24px}.bl-mc-day{font-size:34px}}
        top:10px;right:11px;width:11px;height:11px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 2px rgba(255,255,255,.7),0 0 10px #ef4444;animation:bl-mc-pulse 1.8s ease-in-out infinite}
        @keyframes bl-mc-pulse{50%{transform:scale(1.35)}}
        .bl-mc-pop{position:fixed;z-index:9990;width:min(300px,calc(100vw - 24px));padding:14px;border-radius:26px;color:var(--text,#0f172a);
          background:color-mix(in srgb,var(--surface,#fff) 78%,transparent);-webkit-backdrop-filter:blur(22px) saturate(180%);backdrop-filter:blur(22px) saturate(180%);
          box-shadow:inset 0 0 0 .5px rgba(255,255,255,.55),0 30px 70px -22px rgba(10,30,90,.55);transform-origin:calc(100% - 30px) -10px;animation:bl-mc-in .65s cubic-bezier(.34,1.7,.5,1)}
        @keyframes bl-mc-in{from{opacity:0;transform:scale(.7) translateY(-10px)}}
        .bl-mc-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
        .bl-mc-head b{font-size:15px;font-weight:800;letter-spacing:-.02em}
        .bl-mc-head button{width:32px;height:32px;border-radius:50%;border:0;background:transparent;color:inherit;font-size:20px;cursor:pointer;transition:transform .5s cubic-bezier(.34,1.8,.5,1)}
        .bl-mc-head button:hover{transform:scale(1.2)}
        .bl-mc-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}
        .bl-mc-w{font-size:11px;font-weight:700;opacity:.5;padding:4px 0}
        .bl-mc-d{aspect-ratio:1;border-radius:50%;border:0;background:transparent;color:inherit;font:600 13px/1 system-ui,sans-serif;cursor:pointer;transition:transform .5s cubic-bezier(.34,1.8,.5,1)}
        .bl-mc-d:hover{transform:scale(1.18);background:rgba(37,99,235,.12)}
        .bl-mc-d.today{background:#2563eb;color:#fff}
        .bl-mc-d.due{background:rgba(239,68,68,.16);color:#dc2626;box-shadow:inset 0 0 0 1.5px #ef4444}
        .bl-mc-d.late{background:#ef4444;color:#fff}
        .bl-mc-d.sel{box-shadow:0 0 0 2px var(--text,#0f172a)}
        .bl-mc-note{margin:10px 0 0;min-height:18px;font-size:12.5px;font-weight:600;text-align:center;opacity:.8}
      `}</style>
    </div>
  );
}