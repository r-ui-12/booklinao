"use client";

import { useRouter, usePathname } from "next/navigation";

export default function BackButton({ fallback = "/", roots = [], label = "Back" }) {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  if (roots.includes(pathname)) return null;

  return (
    <button
      type="button"
      className="bl-backbtn"
      aria-label="Go back"
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push(fallback);
      }}
    >
      <span aria-hidden="true">←</span>
      <span className="bl-backbtn-label">{label}</span>
    </button>
  );
}