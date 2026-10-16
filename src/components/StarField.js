"use client";

import { useEffect, useState } from "react";

export default function StarField({ count = 120 }) {
  const [stars, setStars] = useState([]);

  useEffect(() => {
    setStars(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        top: Math.random() * 100 + "%",
        left: Math.random() * 100 + "%",
        size: (Math.random() * 1.8 + 0.8).toFixed(1) + "px",
        delay: (Math.random() * 3.5).toFixed(2) + "s",
        duration: (2.5 + Math.random() * 2.5).toFixed(2) + "s",
      }))
    );
  }, [count]);

  return (
    <div className="bl-stars">
      {stars.map((s) => (
        <div
          key={s.id}
          className="bl-star"
          style={{
            top: s.top, left: s.left, width: s.size, height: s.size,
            animationDelay: s.delay, animationDuration: s.duration,
          }}
        />
      ))}
    </div>
  );
}