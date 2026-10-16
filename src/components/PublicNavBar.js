"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Logo from "./Logo";

export default function PublicNavBar({ patronName }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const glass = {
    position: "absolute",
    inset: 0,
    zIndex: -1,
    pointerEvents: "none",
    background: "rgba(0,0,0,0.34)",
    backdropFilter: "blur(30px) saturate(230%)",
    WebkitBackdropFilter: "blur(30px) saturate(230%)",
    opacity: scrolled ? 1 : 0,
    transition: "opacity .25s ease",
  };

  const close = () => setMenuOpen(false);

  return (
    <div className={"bl-nav" + (scrolled ? " bl-scrolled" : "")}>
      <div style={glass} aria-hidden="true" />

      <div className="bl-left">
        <nav className="bl-links">
          <Link href="/">Home</Link>
          <Link href="/catalog">Search Catalog</Link>
          <Link href="/login">Staff</Link>
        </nav>
        <button
          className="bl-burger"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      <div className="bl-brand">
        <Logo />
        <span className="bl-badge"><span className="bl-badge-dot" />Bolinao Municipal Library</span>
        <div className="bl-baybayin-block">
          <span className="bl-baybayin">ᜊᜓᜃ᜔ᜎᜒᜈᜏ᜔</span>
          <span className="bl-syllables">BU-K-LI-NA-O</span>
        </div>
      </div>

      <div className="bl-nav-right">
        {patronName ? (
          <Link href="/account" className="bl-cta">My Account</Link>
        ) : (
          <Link href="/signin" className="bl-cta">Sign in</Link>
        )}
      </div>

      {menuOpen && (
        <div className="bl-mobile-menu">
          <Link href="/" onClick={close}>Home</Link>
          <Link href="/catalog" onClick={close}>Search Catalog</Link>
          <Link href="/login" onClick={close}>Staff</Link>
        </div>
      )}
    </div>
  );
}