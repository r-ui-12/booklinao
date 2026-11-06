"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { coverColor, coverGlow } from "@/lib/cover";

const POSITIONS = [
  { top: "4%",  left: "4%",  rot: -3, depth: 0.9, w: 118, h: 160 },
  { top: "8%",  left: "37%", rot: 2,  depth: 1.4, w: 118, h: 160 },
  { top: "3%",  left: "70%", rot: -2, depth: 0.7, w: 118, h: 160 },
  { top: "54%", left: "8%",  rot: 3,  depth: 1.2, w: 118, h: 160 },
  { top: "58%", left: "40%", rot: -3, depth: 0.8, w: 118, h: 160 },
  { top: "53%", left: "72%", rot: 2,  depth: 1.5, w: 118, h: 160 },
];

export default function FloatingBooks({ books }) {
  const stageRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const onMove = (e) => {
    const r = stageRef.current.getBoundingClientRect();
    setTilt({
      x: (e.clientX - r.left) / r.width - 0.5,
      y: (e.clientY - r.top) / r.height - 0.5,
    });
  };

  return (
    <div
      className="bl-float-stage"
      ref={stageRef}
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
    >
      {books.slice(0, 6).map((b, i) => {
        const p = POSITIONS[i];
        const tx = tilt.x * 26 * p.depth;
        const ty = tilt.y * 26 * p.depth;
        return (
          <div
            key={b.book_id}
            className="bl-float-slot"
            style={{
              top: p.top, left: p.left, width: p.w, height: p.h,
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