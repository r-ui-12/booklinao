"use client";

import { useState } from "react";

export default function CopyCard({ value }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="bl-btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } catch {}
      }}
    >
      {done ? "Copied ✓" : "Copy card number"}
    </button>
  );
}