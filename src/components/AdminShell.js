"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import AppearanceSwitch from "./AppearanceSwitch";
import BackButton from "./BackButton";
import SignOutButton from "./SignOutButton";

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

const GUIDES = {
  "/admin/circulation": ["Check out & return", ["Search a patron by name, card or mobile number.", "Check their physical ID, then search a book and press the arrow icon.", "Current loans are listed below: use the circular arrows to renew and the return icon to mark returned."]],
  "/admin/reservations": ["Holds", ["A patron picks up a held book at the desk.", "Check it out to them in Circulation and the reservation completes."]],
  "/admin/books/new": ["Add a book", ["Type an ISBN and press Look up to auto-fill, or enter everything by hand."]],
  "/admin/books/descriptions": ["Missing descriptions", ["Type a short description for each book and save it.", "Saved books leave this list. Use Search the web if you need to look one up."]],
  "/admin/books/import": ["Import from the accession book", ["Photograph a page, let the reader extract the text, correct it, then import.", "Duplicates are skipped. Handwriting is read less accurately, so always check the rows."]],
  "/admin/books/archive": ["Archive & weeding", ["Archived books are hidden from the public catalog but kept with their history. Restore any time.", "Weeding suggestions are books not borrowed for a long time. They are suggestions only; the librarian decides."]],
  "/admin/books": ["Books", ["Plus icon adds a book; scissors opens archive & weeding.", "Tick books, pick a section, then press an action. Mark tags as correct keeps sections and removes the AI badge.", "The AI panels sort untagged books and write missing descriptions. Please review their work."]],
  "/admin/patrons/new": ["Register a patron", ["Check the person's physical ID first, then enter the details exactly as shown on it."]],
  "/admin/patrons": ["Patrons", ["Search by name, card number, mobile or email.", "Use the icons on each row to edit, deactivate or reset a password."]],
  "/admin/staff": ["Staff", ["Each staff member should have their own account.", "Deactivate an account instead of deleting it."]],
  "/admin/analytics": ["Analytics", ["Live numbers from the library's records, covering all time.", "Overdue rate = loans returned late plus loans overdue now, divided by all loans.", "Peak hours only include checkouts made after the time-recording update."]],
  "/admin/reports/monthly": ["PLD monthly report", ["Same order as the official form. Fill the blank boxes once, save, then use the copy icons while filling in the official website.", "Checked out is counted from the loans. Add in-library use in the second column; write 0 if none."]],
  "/admin/reports": ["Reports", ["Use Monthly with the month box, or Yearly with the year box."]],
  "/admin/sms": ["Reminders", ["Emails are sent automatically every morning: due tomorrow, overdue, and reservation ready.", "Shows the most recent 100. Failed means the email could not be sent; check the email settings."]],
};

const IC_RULES = [
  [/^archive (&|and) weeding$/, "weed"], [/^\+?\s*add a book$/, "plus"], [/^\+?\s*register a patron$/, "userplus"],
  [/^search$/, "search"], [/^edit$/, "edit"], [/^change$/, "edit"], [/^archive$/, "archive"], [/^restore/, "restore"],
  [/^delete/, "trash"], [/^deactivate/, "ban"], [/^reactivate/, "ok"], [/^renew/, "renew"], [/^(mark returned|return)$/, "ret"],
  [/^check out$/, "out"], [/^cancel( reservation| hold)?$/, "x", true], [/^remove$/, "x"], [/^send (now|reminders)/, "send"],
  [/^print/, "print"], [/^copy$/, "copy"], [/^reset password/, "key"], [/^write missing descriptions/, "edit"],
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

function InfoTip({ pathname }) {
  const [open, setOpen] = useState(false);
  const key = Object.keys(GUIDES).sort((a, b) => b.length - a.length).find((k) => pathname === k || pathname.startsWith(k + "/"));
  useEffect(() => setOpen(false), [pathname]);
  if (!key) return null;
  const [title, lines] = GUIDES[key];
  return (
    <span className="bl-info-wrap" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" className="bl-info" aria-label={"How to use: " + title} aria-expanded={open}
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

    useEffect(() => {
    const box = document.querySelector(".bl-content");
    if (!box) return;
    const run = () => {
      box.querySelectorAll("button, a").forEach((el) => {
        if (el.closest(".bl-tabbar") || el.dataset.noic !== undefined) return;
        if ([...el.childNodes].some((n) => n.nodeType === 1)) return;
        const raw = el.textContent.replace(/→/g, "").replace(/\s+/g, " ").trim();
        const t = raw.toLowerCase().replace(/^\+\s*/, "+");
        const hit = t && IC_RULES.find(([re, , rowOnly]) => re.test(t) && (!rowOnly || el.closest("tr, li")));
        if (hit) {
          if (el.dataset.ic !== hit[1]) el.dataset.ic = hit[1];
          const tip = raw.replace(/^\+\s*/, "");
          if (el.getAttribute("data-tip") !== tip) { el.setAttribute("data-tip", tip); el.setAttribute("aria-label", tip); }
        } else if (el.dataset.ic) {
          delete el.dataset.ic;
        }
      });
    };
    run();
    const mo = new MutationObserver(run);
    mo.observe(box, { childList: true, subtree: true, characterData: true });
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
        <SignOutButton action={logout} className="bl-tool"><Icon name="out" />Sign out</SignOutButton>
        <AppearanceSwitch />
        <Link href="/" className="bl-side-foot">View public site ↗</Link>
      </aside>

      <div className="bl-main-col">
        <header className="bl-top">
          <div className="bl-top-left">
            <BackButton fallback="/admin/circulation" roots={[]} />
            <p className="bl-top-title">{current?.[1] ?? "Staff console"}</p>
          </div>
          <div className="bl-top-right">
            <InfoTip pathname={pathname} />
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