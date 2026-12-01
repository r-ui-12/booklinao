"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SoundFX } from "@/lib/sound";
import ChatWidget from "./ChatWidget";

export default function SiteExtras() {
  const pathname = usePathname();
  const router = useRouter();
  const [muted, setMuted] = useState(false);

  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    setMuted(SoundFX.isMuted());
  }, []);

  useEffect(() => {
    if (isAdmin) return;

    const onClick = (e) => {
      const el = e.target.closest("a, button, [role='button']");
      if (el) SoundFX.forElement(el);
    };
    const onOver = (e) => {
      const el = e.target.closest(".bl-btn, .bl-cta, .bl-card, .bl-float-book, .bl-chip");
      if (el && !el.contains(e.relatedTarget)) {
        if (el.matches(".bl-card, .bl-float-book")) SoundFX.hoverBook();
        else SoundFX.hover();
      }
    };

    document.addEventListener("click", onClick);
    document.addEventListener("mouseover", onOver);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("mouseover", onOver);
    };
  }, [isAdmin]);

  if (isAdmin) return null;

  const toggleSound = () => {
    const next = !muted;
    SoundFX.setMuted(next);
    setMuted(next);
  };

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/");
  };

  return (
    <>
      {pathname !== "/" && (
        <button className="bl-fab bl-fab-back" onClick={goBack} aria-label="Go back">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
            <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
      <button
        className="bl-fab bl-fab-sound"
        onClick={toggleSound}
        aria-label={muted ? "Unmute sounds" : "Mute sounds"}
      >
        {muted ? "🔇" : "🔊"}
      </button>
      <ChatWidget />
    </>
  );
}