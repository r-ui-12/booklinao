"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import AppearanceSwitch from "./AppearanceSwitch";
import BackButton from "./BackButton";
import "./patron-ui.css";
import { SoundFX } from "@/lib/sound";
import { LIBRARY } from "@/lib/library";
import SignOutButton from "./SignOutButton";

const ICONS = {
  home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z"/>',
  catalog: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  visit: '<path d="M12 22s7-7.6 7-13a7 7 0 0 0-14 0c0 5.4 7 13 7 13z"/><circle cx="12" cy="9" r="2.5"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/><path d="M6 15h4"/>',
  staff: '<rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  soundOn: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>',
  soundOff: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  guide: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
};

const TITLES = [
  ["/account/card", "My library card"], ["/account/password", "Change password"], ["/account", "My account"],
  ["/catalog", "Catalog"], ["/books", "Book details"], ["/guide", "Site guide"], ["/visit", "Visit the library"], ["/home", "Home"],
];
const PATRON_GUIDES = {
  "/home": ["Home", ["Search by topic, title or feeling. The search understands meaning.", "The calendar tile shows today, or your next due date in red.", "Tap a book to see details and reserve it."]],
  "/catalog": ["Catalog", ["Type what you want to read, even a mood or a topic.", "Use the section chips to narrow by collection.", "Open a book and press Reserve to hold it."]],
  "/books": ["Book details", ["Check availability and reserve in one tap.", "If every copy is out, you join the queue and see the next available date."]],
  "/account/card": ["Library card", ["Tap the card to flip it and show the QR code.", "Show it at the desk together with your physical ID to borrow."]],
  "/account/password": ["Change password", ["Choose a new password you have not used before."]],
  "/account": ["My account", ["See your loans, due dates and reservations.", "Cancel a reservation you no longer need."]],
  "/guide": ["Site guide", ["A quick tour of what you can do on this site."]],
  "/visit": ["Visit the library", ["Opening hours, location and what to bring."]],
};

function PatronInfo({ pathname }) {
  const [open, setOpen] = useState(false);
  const key = Object.keys(PATRON_GUIDES).sort((a, b) => b.length - a.length).find((k) => pathname === k || pathname.startsWith(k + "/"));
  useEffect(() => setOpen(false), [pathname]);
  if (!key) return null;
  const [title, lines] = PATRON_GUIDES[key];
  return (
    <span className="bl-info-wrap" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" data-notip className="bl-info" aria-label={"How to use: " + title} aria-expanded={open}
        onClick={() => setOpen((o) => !o)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>i</button>
      {open && (
        <div className="bl-info-pop" role="tooltip">
          <b>{title}</b>
          <ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      )}
    </span>
  );
}

function Icon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  );
}

const VISITOR_LINKS = [
  ["/catalog", "Catalog", "catalog"],
  ["/guide", "New to the site?", "guide"],
  ["/visit", "Visit the library", "visit"],
  ["/register", "Get a library card", "users"],
  ["/login", "Staff sign-in", "staff"],
];
const PATRON_LINKS = [
  ["/home", "Home", "home"],
  ["/catalog", "Catalog", "catalog"],
  ["/account", "My account", "users"],
  ["/account/card", "My library card", "card"],
  ["/guide", "Site guide", "guide"],
  ["/visit", "Visit the library", "visit"],
];

export default function PublicNavBar({ patronName, logout }) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("light");
  const [muted, setMuted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const links = patronName ? PATRON_LINKS : VISITOR_LINKS;

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    setMuted(SoundFX.isMuted());
    try {
      const off = localStorage.getItem("bl-side-off") === "1";
      setCollapsed(off);
      document.documentElement.classList.toggle("bl-side-off", off);
    } catch {}
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function flipTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("bl-theme", next);
    } catch {}
    setTheme(next);
  }
  function flipSound() {
    const next = !muted;
    SoundFX.setMuted(next);
    setMuted(next);
  }

  function toggleSide() {
    const next = !collapsed;
    setCollapsed(next);
    document.documentElement.classList.toggle("bl-side-off", next);
    try { localStorage.setItem("bl-side-off", next ? "1" : "0"); } catch {}
  }

  function goBack() {
    if (window.history.length > 1) router.back();
    else router.push("/");
  }
  function toggleChat() {
    document.querySelector('button[aria-label$="assistant"]')?.click();
    setOpen(false);
  }

  const isActive = (href) =>
    href === "/home"
      ? pathname === "/home"
      : href === "/catalog"
      ? pathname.startsWith("/catalog") || pathname.startsWith("/books")
      : href === "/account"
      ? pathname === "/account" || pathname.startsWith("/account/password")
      : pathname.startsWith(href);

  // Blur is inline on purpose: the CSS build step drops backdrop-filter.
  const glass = {
    background: "var(--nav-glass)",
    backdropFilter: "blur(18px) saturate(170%)",
    WebkitBackdropFilter: "blur(18px) saturate(170%)",
    boxShadow: scrolled ? "var(--shadow-sm)" : "none",
  };

  if (!patronName) {
    const vlinks = [
      ["/catalog", "Catalog"],
      ["/guide", "New to the site?"],
      ["/visit", "Visit"],
      ["/register", "Get a library card"],
    ];
    return (
      <>
        <header className="bl-vtop" style={glass}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
            <BackButton fallback="/" roots={["/", "/catalog"]} />
            <Logo />
          </div>
          <nav className={"bl-vnav" + (open ? " open" : "")}>
            {vlinks.map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} className={isActive(href) ? "active" : ""}>
                {label}
              </Link>
            ))}
            <Link href="/login" onClick={() => setOpen(false)} className="bl-vstaff">Staff</Link>
          </nav>
          <div className="bl-vtools">
            <button className="bl-icon-btn" onClick={flipTheme} aria-label="Toggle dark mode">
              <Icon name={theme === "dark" ? "sun" : "moon"} />
            </button>
            <button className="bl-icon-btn" onClick={flipSound} aria-label="Toggle sound">
              <Icon name={muted ? "soundOff" : "soundOn"} />
            </button>
            <Link href="/signin" className="bl-cta">Sign in</Link>
            <button className="bl-icon-btn bl-vburger" onClick={() => setOpen((o) => !o)} aria-label="Open menu">☰</button>
          </div>
        </header>

        <nav className="bl-tabbar bl-tabbar-v" aria-label="Quick navigation">
          {[
            ["/catalog", "Catalog", "catalog"],
            ["/guide", "Guide", "guide"],
            ["/visit", "Visit", "visit"],
            ["/register", "Join", "users"],
          ].map(([href, label, icon]) => (
            <Link key={href} href={href} className={isActive(href) ? "active" : ""}>
              <Icon name={icon} />
              <span>{label}</span>
            </Link>
          ))}
          <Link href="/signin" className="bl-tab-cta">
            <Icon name="login" />
            <span>Sign in</span>
          </Link>
        </nav>
      </>
    );
  }

  return (
    <>
      {open && <div className="bl-scrim" onClick={() => setOpen(false)} />}

      <aside className={"bl-pside" + (open ? " open" : "")}>
        <Logo />
        <nav className="bl-side-nav">
          <div>
            <p className="bl-side-group">Menu</p>
            {links.map(([href, label, icon]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} className={isActive(href) ? "active" : ""}>
                <Icon name={icon} />
                {label}
              </Link>
            ))}
          </div>
        </nav>
        <div className="bl-pside-tools">
          <p className="bl-side-group">Tools</p>
          <button className="bl-tool" onClick={goBack}><Icon name="back" />Go back</button>
          <button className="bl-tool" onClick={toggleChat}><Icon name="chat" />Ask the assistant</button>
          <button className="bl-tool" onClick={flipSound}>
            <Icon name={muted ? "soundOff" : "soundOn"} />
            {muted ? "Sound off" : "Sound on"}
          </button>
          {patronName && logout && <SignOutButton action={logout} className="bl-tool"><Icon name="out" />Sign out</SignOutButton>}
          <AppearanceSwitch />
        </div>
      </aside>

      <header className="bl-ptop">
        <div className="bl-ptop-left">
          <button className="bl-icon-btn bl-pcollapse" onClick={toggleSide} aria-label={collapsed ? "Open side panel" : "Close side panel"}>
            <Icon name="menu" />
          </button>
          <BackButton fallback="/home" roots={["/home", "/catalog", "/account", "/account/card"]} />
          <p className="bl-top-title">{(TITLES.find(([k]) => pathname === k || pathname.startsWith(k + "/")) ?? [0, "BookLinao"])[1]}</p>
        </div>
        <div className="bl-ptop-right">
          <PatronInfo pathname={pathname} />
          <Link href="/account" className="bl-userchip">
            <span className="bl-avatar">{patronName.trim().charAt(0).toUpperCase()}</span>
            {patronName.split(" ")[0]}
          </Link>
        </div>
      </header>
        <nav className="bl-tabbar bl-tabbar-p" aria-label="Quick navigation">
        {[
          ["/home", "Home", "home"],
          ["/catalog", "Catalog", "catalog"],
          ["/account/card", "Card", "card"],
          ["/account", "Account", "users"],
        ].map(([href, label, icon]) => (
          <Link key={href} href={href} className={isActive(href) ? "active" : ""}>
            <Icon name={icon} />
            <span>{label}</span>
          </Link>
        ))}
        <button type="button" onClick={() => setOpen(true)}>
          <Icon name="menu" />
          <span>More</span>
        </button>
      </nav>
    </>
  );
}