"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import AppearanceSwitch from "./AppearanceSwitch";
import BackButton from "./BackButton";

const ICONS = {
  circ: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
  res: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
  books: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  imp: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
};

ICONS.menu = '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>';
ICONS.out = '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>';
const GROUPS = [
  { label: "Front desk", items: [["/admin/circulation", "Circulation", "circ"], ["/admin/reservations", "Reservations", "res"]] },
  { label: "Catalog", items: [["/admin/books", "Books", "books"], ["/admin/books/import", "Import", "imp"], ["/admin/books/archive", "Archive", "books"]] },
  { label: "People", items: [["/admin/patrons", "Patrons", "users"], ["/admin/staff", "Staff", "users"]] },
  { label: "Insights", items: [["/admin/analytics", "Analytics", "chart"], ["/admin/reports", "Reports", "chart"], ["/admin/reports/monthly", "PLD monthly report", "chart"], ["/admin/sms", "Reminders", "bell"]] },
];

function Icon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  );
}

export default function AdminShell({ name, logout, canManageStaff = false, children }) {
  const groups = GROUPS.map((g) => ({
    ...g,
    items: g.items.filter(([href]) => href !== "/admin/staff" || canManageStaff),
  }));
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    try {
      const off = localStorage.getItem("bl-side-off") === "1";
      setCollapsed(off);
      document.documentElement.classList.toggle("bl-side-off", off);
    } catch {}
  }, []);
  function toggleSide() {
    const next = !collapsed;
    setCollapsed(next);
    document.documentElement.classList.toggle("bl-side-off", next);
    try { localStorage.setItem("bl-side-off", next ? "1" : "0"); } catch {}
  }
  function onMenu() {
    if (window.matchMedia("(max-width: 960px)").matches) setOpen(true);
    else toggleSide();
  }

  const current = GROUPS.flatMap((g) => g.items)
    .filter(([href]) => pathname === href || pathname.startsWith(href + "/"))
    .sort((a, b) => b[0].length - a[0].length)[0];
    useEffect(() => {
    const label = (current?.[1] ?? "").toLowerCase().trim();
    const box = document.querySelector(".bl-content");
    if (!label || !box) return;
    const check = () => {
      const h1 = box.querySelector("h1");
      if (!h1) return;
      const text = h1.textContent.toLowerCase().trim();
      h1.style.display = text && (text.includes(label) || label.includes(text)) ? "none" : "";
    };
    check();
    const mo = new MutationObserver(check);
    mo.observe(box, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [pathname]);
  return (
    <div className="bl-admin">
      {open && <div className="bl-scrim" onClick={() => setOpen(false)} />}

      <aside className={"bl-side" + (open ? " open" : "")}>
        <Logo href="/admin/circulation" sub="Staff console" />
        <nav className="bl-side-nav">
          {GROUPS.map((g) => (
            <div key={g.label}>
              <p className="bl-side-group">{g.label}</p>
              {g.items.map(([href, label, icon]) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} className={current?.[0] === href ? "active" : ""}>
                  <Icon name={icon} />
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <form action={logout}>
          <button type="submit" className="bl-tool"><Icon name="out" />Sign out</button>
        </form>
        <AppearanceSwitch />
        <Link href="/" className="bl-side-foot">View public site ↗</Link>
      </aside>

      <div className="bl-main-col">
        <header className="bl-top">
          <div className="bl-top-left">
            <p className="bl-top-title">{current?.[1] ?? "Staff console"}</p>
          </div>
          <div className="bl-top-right">
            <BackButton fallback="/admin/circulation" roots={[]} />
            <span className="bl-userchip">
              <span className="bl-avatar">{(name ?? "?").trim().charAt(0).toUpperCase()}</span>
              {name}
            </span>
          </div>
        </header>
        <div className="bl-content">{children}</div>
      </div>

      <nav className="bl-tabbar bl-tabbar-a" aria-label="Quick navigation">
        {[
          ["/admin/circulation", "Desk", "circ"],
          ["/admin/reservations", "Holds", "res"],
          ["/admin/books", "Books", "books"],
          ["/admin/patrons", "Patrons", "users"],
        ].map(([href, label, icon]) => (
          <Link key={href} href={href} className={pathname === href || pathname.startsWith(href + "/") ? "active" : ""}>
            <Icon name={icon} />
            <span>{label}</span>
          </Link>
        ))}
        <button type="button" onClick={() => setOpen(true)}>
          <Icon name="menu" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}