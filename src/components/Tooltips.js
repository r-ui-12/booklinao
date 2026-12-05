"use client";

import { useEffect, useRef, useState } from "react";

// Website-wide hover tooltips: hover a button/link/icon for ~0.5s and it says what it is for.
export default function Tooltips() {
  const [tip, setTip] = useState(null);
  const timer = useRef(null);
  const cur = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const hide = () => {
      clearTimeout(timer.current);
      cur.current = null;
      setTip(null);
    };
    const textOf = (el) => {
      const t = el.getAttribute("title");
      if (t) {
        el.setAttribute("data-tip", t);
        el.removeAttribute("title");
      }
      return el.getAttribute("data-tip") || el.getAttribute("aria-label") || "";
    };
    const over = (e) => {
      const el = e.target.closest?.("[data-tip], [title], button, a, [role='button'], summary");
      if (!el || el === cur.current) return;
      hide();
      if (el.hasAttribute("data-notip")) return;
      const text = textOf(el).trim();
      const visible = (el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      if (!text || text.toLowerCase() === visible) return;
      cur.current = el;
      timer.current = setTimeout(() => {
        const r = el.getBoundingClientRect();
        const below = r.top < 56;
        setTip({
          text,
          x: Math.min(Math.max(r.left + r.width / 2, 130), window.innerWidth - 130),
          y: below ? r.bottom + 10 : r.top - 10,
          below,
        });
      }, 500);
    };
    const out = (e) => {
      if (cur.current && !cur.current.contains(e.relatedTarget)) hide();
    };
    document.addEventListener("mouseover", over);
    document.addEventListener("mouseout", out);
    document.addEventListener("mousedown", hide);
    document.addEventListener("keydown", hide);
    window.addEventListener("scroll", hide, true);
    return () => {
      document.removeEventListener("mouseover", over);
      document.removeEventListener("mouseout", out);
      document.removeEventListener("mousedown", hide);
      document.removeEventListener("keydown", hide);
      window.removeEventListener("scroll", hide, true);
      clearTimeout(timer.current);
    };
  }, []);

  if (!tip) return null;
  return (
    <div className={"bl-tip" + (tip.below ? " below" : "")} style={{ left: tip.x, top: tip.y }} role="tooltip">
      {tip.text}
      <style>{`
        .bl-tip{position:fixed;z-index:99999;pointer-events:none;max-width:240px;padding:7px 12px;border-radius:14px;font:600 12.5px/1.35 system-ui,sans-serif;text-align:center;color:var(--text,#0f172a);
          background:color-mix(in srgb,var(--surface,#fff) 70%,transparent);-webkit-backdrop-filter:blur(14px) saturate(180%);backdrop-filter:blur(14px) saturate(180%);
          box-shadow:inset 0 0 0 .5px rgba(255,255,255,.5),0 12px 28px -12px rgba(10,30,90,.45);transform:translate(-50%,-100%);animation:bl-tip-in .5s cubic-bezier(.34,1.8,.5,1)}
        .bl-tip.below{transform:translate(-50%,0)}
        @keyframes bl-tip-in{from{opacity:0;transform:translate(-50%,-85%) scale(.8)}}
        .bl-tip.below{animation-name:bl-tip-in-b}
        @keyframes bl-tip-in-b{from{opacity:0;transform:translate(-50%,-15%) scale(.8)}}
      `}</style>
    </div>
  );
}