"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function SignOutButton({ action, className, children }) {
  const [open, setOpen] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const dialog = open ? (
    <div className="bl-dlg-scrim" onClick={() => setOpen(false)} role="presentation">
      <div className="bl-dlg" role="alertdialog" aria-modal="true" aria-label="Sign out" onClick={(e) => e.stopPropagation()}>
        <p className="bl-dlg-title">Sign out?</p>
        <div className="bl-dlg-row">
          <button type="button" className="bl-dlg-no" onClick={() => setOpen(false)} autoFocus>Stay</button>
          <button type="button" className="bl-dlg-yes" onClick={() => formRef.current?.requestSubmit()}>Sign out</button>
        </div>
      </div>
      <style>{`
        .bl-dlg-scrim{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;background:rgba(8,16,40,.38);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:bl-dlg-fade .25s ease}
        .bl-dlg{width:min(320px,100%);padding:22px;border-radius:26px;text-align:center;color:var(--text,#0f172a);background:color-mix(in srgb,var(--surface,#fff) 82%,transparent);-webkit-backdrop-filter:blur(22px) saturate(180%);backdrop-filter:blur(22px) saturate(180%);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.5),0 30px 70px -20px rgba(10,30,90,.5);animation:bl-dlg-pop .6s cubic-bezier(.34,1.7,.5,1)}
        .bl-dlg-title{margin:0 0 16px;font-size:19px;font-weight:800;letter-spacing:-.02em}
        .bl-dlg-row{display:flex;gap:10px}
        .bl-dlg-row button{flex:1;height:44px;border-radius:999px;font:inherit;font-weight:700;cursor:pointer;border:1px solid var(--line,#d6deef);background:transparent;color:inherit;transition:transform .5s cubic-bezier(.34,1.8,.5,1)}
        .bl-dlg-row button:active{transform:scale(.94)}
        .bl-dlg-row .bl-dlg-yes{background:#2563eb;border-color:#2563eb;color:#fff}
        @keyframes bl-dlg-fade{from{opacity:0}}
        @keyframes bl-dlg-pop{from{opacity:0;transform:scale(.8) translateY(12px)}}
      `}</style>
    </div>
  ) : null;

  return (
    <form action={action} ref={formRef} style={{ display: "contents" }}>
      <button type="button" className={className} onClick={() => setOpen(true)}>{children}</button>
      {dialog && typeof document !== "undefined" ? createPortal(dialog, document.body) : null}
    </form>
  );
}