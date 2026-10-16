"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

export default function Logo() {
  const eye1 = useRef(null);
  const eye2 = useRef(null);
  const pupil1 = useRef(null);
  const pupil2 = useRef(null);

  useEffect(() => {
    const pairs = [[eye1, pupil1], [eye2, pupil2]];
    const onMove = (e) => {
      pairs.forEach(([eyeRef, pupilRef]) => {
        if (!eyeRef.current || !pupilRef.current) return;
        const r = eyeRef.current.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const dist = Math.min(3.5, Math.hypot(dx, dy) / 20);
        const a = Math.atan2(dy, dx);
        pupilRef.current.style.transform =
          `translate(calc(-50% + ${Math.cos(a) * dist}px), calc(-50% + ${Math.sin(a) * dist}px))`;
      });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <Link href="/" className="bl-logo">
      <span>B</span>
      <span className="bl-eyes">
        <span className="bl-eye" ref={eye1}><span className="bl-pupil" ref={pupil1} /></span>
        <span className="bl-eye bl-monocle" ref={eye2}><span className="bl-pupil" ref={pupil2} /></span>
      </span>
      <span>K Linao</span>
    </Link>
  );
}