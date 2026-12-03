"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { coverColor, coverGlow } from "@/lib/cover";

const POSITIONS = [
  { top: "4%",  left: "4%",  rot: -3, depth: 0.9 },
  { top: "8%",  left: "37%", rot: 2,  depth: 1.4 },
  { top: "3%",  left: "70%", rot: -2, depth: 0.7 },
  { top: "54%", left: "8%",  rot: 3,  depth: 1.2 },
  { top: "58%", left: "40%", rot: -3, depth: 0.8 },
  { top: "53%", left: "72%", rot: 2,  depth: 1.5 },
];

// Phone layout: a symmetric fan of 5, center book on top
const MOBILE = [
  { top: "30%", left: "calc(50% - 42px - 132px)", rot: -14, depth: 0.7, z: 1 },
  { top: "14%", left: "calc(50% - 42px - 66px)",  rot: -7,  depth: 1.0, z: 2 },
  { top: "3%",  left: "calc(50% - 42px)",         rot: 0,   depth: 1.4, z: 3 },
  { top: "14%", left: "calc(50% - 42px + 66px)",  rot: 7,   depth: 1.0, z: 2 },
  { top: "30%", left: "calc(50% - 42px + 132px)", rot: 14,  depth: 0.7, z: 1 },
];

const clamp = (v) => Math.max(-0.5, Math.min(0.5, v));

export default function FloatingBooks({ books }) {
  const stageRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [scroll, setScroll] = useState(0);
  const asked = useRef(false);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(max-width: 860px)");
    const update = () => setMobile(m.matches);
    update();
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, []);
  const onOrient = useRef((e) => {
    if (e.gamma == null || e.beta == null) return;
    setTilt({ x: clamp(e.gamma / 40), y: clamp((e.beta - 50) / 40) });
  });

  // Scroll parallax (desktop and phone)
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = stageRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const offset = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      setScroll(Math.max(-1, Math.min(1, offset)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Phone tilt (Android: automatic; iPhone: asks on first touch)
  useEffect(() => {
    const D = window.DeviceOrientationEvent;
    if (!D || typeof D.requestPermission === "function") return;
    const fn = onOrient.current;
    window.addEventListener("deviceorientation", fn);
    return () => window.removeEventListener("deviceorientation", fn);
  }, []);

  function askGyro() {
    if (asked.current) return;
    asked.current = true;
    const D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === "function") {
      D.requestPermission()
        .then((s) => {
          if (s === "granted") window.addEventListener("deviceorientation", onOrient.current);
        })
        .catch(() => {});
    }
  }

  const aim = (cx, cy) => {
    const r = stageRef.current.getBoundingClientRect();
    setTilt({ x: clamp((cx - r.left) / r.width - 0.5), y: clamp((cy - r.top) / r.height - 0.5) });
  };

  return (
    <div
      className="bl-float-stage"
      ref={stageRef}
      onMouseMove={(e) => aim(e.clientX, e.clientY)}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      onTouchStart={askGyro}
      onTouchMove={(e) => aim(e.touches[0].clientX, e.touches[0].clientY)}
    >
      {books.slice(0, mobile ? 5 : 6).map((b, i) => {
        const p = (mobile ? MOBILE : POSITIONS)[i];
        const tx = tilt.x * 26 * p.depth;
        const ty = tilt.y * 26 * p.depth + scroll * 46 * p.depth;
        return (
          <div
            key={b.book_id}
            className="bl-float-slot"
            style={{
              top: p.top,
              left: p.left,
              zIndex: p.z,
              "--i": i,
              width: "calc(var(--s, 1) * 118px)",
              height: "calc(var(--s, 1) * 160px)",
              transform: `translate(${tx}px, ${ty}px) rotate(${p.rot}deg)`,
            }}
          >
            <Link
              href={`/books/${b.book_id}`}
              className="bl-float-book"
              style={{ background: coverColor(b.title), boxShadow: `0 0 24px ${coverGlow(b.title)}` }}
            >
              <span>{b.title}</span>
            </Link>
          </div>
        );
      })}
    </div>
  );
}