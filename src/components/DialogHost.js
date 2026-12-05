"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function DialogHost() {
  const [d, setD] = useState(null);
  const [val, setVal] = useState("");
  const resolver = useRef(null);

  useEffect(() => {
    window.__blAsk = (o) =>
      new Promise((res) => {
        resolver.current?.(o.type === "prompt" ? null : false);
        resolver.current = res;
        setVal("");
        setD(o);
      });
    return () => { delete window.__blAsk; };
  }, []);

  const close = (v) => {
    resolver.current?.(v);
    resolver.current = null;
    setD(null);
  };

  useEffect(() => {
    if (!d) return;
    const onKey = (e) => {
      if (e.key === "Escape") close(d.type === "prompt" ? null : false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [d]);

  if (!d || typeof document === "undefined") return null;
  const isPrompt = d.type === "prompt";
  const danger = d.danger ?? /delete|cannot be undone|deactivate|stop working/i.test(d.message);
  const submit = () => close(isPrompt ? val : true);

  return createPortal(
    <div className="bl-dlg-scrim" onClick={() => close(isPrompt ? null : false)} role="presentation">
      <div className="bl-dlg" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <p className="bl-dlg-title">{d.title ?? (isPrompt ? "Enter a value" : "Are you sure?")}</p>
        <p className="bl-dlg-msg">{d.message}</p>
        {isPrompt && (
          <input className="bl-dlg-input" autoFocus value={val} onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()} />
        )}
        <div className="bl-dlg-row">
          <button type="button" className="bl-dlg-no" onClick={() => close(isPrompt ? null : false)} autoFocus={!isPrompt}>Cancel</button>
          <button type="button" className={"bl-dlg-yes" + (danger ? " danger" : "")} onClick={submit}>{d.yes ?? (isPrompt ? "Save" : "Confirm")}</button>
        </div>
      </div>
      <style>{`
        .bl-dlg-scrim{position:fixed;inset:0;z-index:99998;display:grid;place-items:center;padding:20px;background:rgba(8,16,40,.38);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:bl-dlg-fade .25s ease}
        .bl-dlg{width:min(360px,100%);padding:22px;border-radius:26px;text-align:center;color:var(--text,#0f172a);background:color-mix(in srgb,var(--surface,#fff) 82%,transparent);-webkit-backdrop-filter:blur(22px) saturate(180%);backdrop-filter:blur(22px) saturate(180%);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.5),0 30px 70px -20px rgba(10,30,90,.5);animation:bl-dlg-pop .6s cubic-bezier(.34,1.7,.5,1)}
        .bl-dlg-title{margin:0 0 8px;font-size:19px;font-weight:800;letter-spacing:-.02em}
        .bl-dlg-msg{margin:0 0 18px;font-size:14px;line-height:1.5;opacity:.8}
        .bl-dlg-input{width:100%;height:44px;margin:0 0 16px;padding:0 14px;border-radius:14px;border:1px solid var(--line,#d6deef);background:var(--surface,#fff);color:inherit;font:inherit}
        .bl-dlg-row{display:flex;gap:10px}
        .bl-dlg-row button{flex:1;height:44px;border-radius:999px;font:inherit;font-weight:700;cursor:pointer;border:1px solid var(--line,#d6deef);background:transparent;color:inherit;transition:transform .5s cubic-bezier(.34,1.8,.5,1)}
        .bl-dlg-row button:active{transform:scale(.94)}
        .bl-dlg-row .bl-dlg-yes{background:#2563eb;border-color:#2563eb;color:#fff}
        .bl-dlg-row .bl-dlg-yes.danger{background:#dc2626;border-color:#dc2626}
        @keyframes bl-dlg-fade{from{opacity:0}}
        @keyframes bl-dlg-pop{from{opacity:0;transform:scale(.8) translateY(12px)}}
      `}</style>
    </div>,
    document.body
  );
}