"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { coverColor, coverGlow } from "@/lib/cover";

const POSITIONS = [
  { top: "4%",  left: "20%", rot: -8,  depth: 1.3, w: 100, h: 135 },
  { top: "2%",  left: "58%", rot: 6,   depth: 0.8, w: 84,  h: 114 },
  { top: "36%", left: "4%",  rot: 9,   depth: 1.1, w: 90,  h: 122 },
  { top: "40%", left: "62%", rot: -6,  depth: 1.6, w: 108, h: 146 },
  { top: "70%", left: "28%", rot: 5,   depth: 0.7, w: 76,  h: 104 },
  { top: "68%", left: "72%", rot: -11, depth: 1.2, w: 94,  h: 128 },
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