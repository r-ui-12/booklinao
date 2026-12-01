"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export default function ChipsRow({ children }) {
  const rowRef = useRef(null);
  const trackRef = useRef(null);
  const drag = useRef(null);
  const [thumb, setThumb] = useState({ w: 0, x: 0, show: false });
  const [grip, setGrip] = useState(false);

  const measure = useCallback(() => {
    const row = rowRef.current, track = trackRef.current;
    if (!row || !track) return;
    const tw = track.clientWidth;
    const ratio = row.clientWidth / row.scrollWidth;
    const w = Math.max(56, tw * ratio);
    const max = row.scrollWidth - row.clientWidth;
    const x = max > 0 ? (row.scrollLeft / max) * (tw - w) : 0;
    setThumb({ w, x, show: ratio < 0.999 });
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    measure();
    row.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    const ro = new ResizeObserver(measure);
    ro.observe(row);
    return () => {
      row.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      ro.disconnect();
    };
  }, [measure]);

  const onDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    rowRef.current.style.scrollBehavior = "auto";
    drag.current = { startX: e.clientX, startLeft: rowRef.current.scrollLeft };
    setGrip(true);
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const row = rowRef.current, track = trackRef.current;
    const travel = track.clientWidth - thumb.w;
    const max = row.scrollWidth - row.clientWidth;
    if (travel <= 0) return;
    row.scrollLeft = drag.current.startLeft + ((e.clientX - drag.current.startX) / travel) * max;
  };
  const onUp = () => { drag.current = null; setGrip(false); if (rowRef.current) rowRef.current.style.scrollBehavior = ""; };
  const onTrack = (e) => {
    if (e.target !== e.currentTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const row = rowRef.current;
    row.scrollTo({ left: ((e.clientX - rect.left) / rect.width) * (row.scrollWidth - row.clientWidth), behavior: "smooth" });
  };

  return (
    <div className="bl-chips-wrap">
      <div className="bl-chips" ref={rowRef}>{children}</div>
      <div className="bl-sb-track" ref={trackRef} onPointerDown={onTrack} style={{ opacity: thumb.show ? 1 : 0 }}>
        <div
          className={"bl-sb-thumb" + (grip ? " grip" : "")}
          style={{ width: thumb.w, left: thumb.x }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />
      </div>
    </div>
  );
}