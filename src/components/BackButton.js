"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter, usePathname } from "next/navigation";

export default function BackButton({ fallback = "/", roots = [], label = "Back" }) {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const m = window.matchMedia("(max-width: 960px)");
    const update = () => setMobile(m.matches);
    update();
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, []);

  if (roots.includes(pathname)) return null;

  const button = (
    <button
      type="button"
      className={"bl-backbtn" + (mobile ? " bl-back-float" : "")}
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

  return mobile ? createPortal(button, document.body) : button;
}