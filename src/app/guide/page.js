import Link from "next/link";
import PublicNav from "@/components/PublicNav";
import GuideChat from "@/components/GuideChat";
import { POLICY } from "@/lib/policy";

export const metadata = { title: "New to the site? — BookLinao" };

const STEPS = [
  { title: "Search the catalog", href: "/catalog", cta: "Open the catalog",
    text: "Type a title or an author, or just describe what you want to read, like “a story about grief and healing”. The search understands meaning, not only exact words." },
  { title: "Open a book", href: "/catalog", cta: "Browse books",
    text: "Tap any book to see its description, whether a copy is available, and similar books you might like." },
  { title: "Get a library card", href: "/register", cta: "Register online",
    text: "Fill in the short form, then open the link we email you to set your password. Your card number appears under My library card." },
  { title: "Reserve a book", href: "/signin", cta: "Sign in",
    text: `Sign in, open a book and press Reserve. If every copy is out you join a waiting list and see an estimated date. You can hold up to ${POLICY.MAX_ACTIVE_RESERVATIONS} reservations (1 until your ID is checked).` },
  { title: "Pick it up", href: "/visit", cta: "Visit the library",
    text: "Bring your original valid ID to the library desk. The librarian verifies it, and you leave it at the desk while you have the book. A held copy waits 24 hours." },
  { title: "Track your books", href: "/account", cta: "My account",
    text: "My account shows your reservations, queue position, due dates and past loans." },
];

export default function GuidePage() {
  return (
    <div className="bl-page">
      <PublicNav />
      <main className="bl-wrap">
        <div className="bl-cat-head">
          <span className="bl-eyebrow"><span className="bl-eyebrow-dot" />Start here</span>
          <h1 className="bl-title">New to the site?</h1>
          <p className="bl-cat-sub">Six quick steps from finding a book to taking it home.</p>
        </div>

        <div className="bl-steps">
          {STEPS.map((s, i) => (
            <div key={s.title} className="bl-step">
              <span className="bl-step-num">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <Link href={s.href}>{s.cta} →</Link>
            </div>
          ))}
        </div>

        <h2 className="bl-guide-h">Borrowing rules at a glance</h2>
        <div className="bl-rules">
          <div><b>{POLICY.MAX_ACTIVE_LOANS}</b><span>books at a time</span></div>
          <div><b>{POLICY.LOAN_DAYS} days</b><span>per loan</span></div>
          <div><b>{POLICY.MAX_LOAN_DAYS} days</b><span>max with renewal</span></div>
          <div><b>24 hrs</b><span>hold for pickup</span></div>
          <div><b>No fines</b><span>ever</span></div>
        </div>
        <p className="bl-cat-sub" style={{ marginTop: 10 }}>
          Returning a book late puts your account on a 1-month probation (1 book at a time). Three on-time returns in a row end it.
        </p>

        <h2 className="bl-guide-h">Handy tools</h2>
        <p className="bl-cat-sub">
          Open the menu (☰ on phones) for <b>Go back</b>, <b>Ask the assistant</b>, <b>Sound</b> and <b>Dark mode</b>.
          The 💬 button at the bottom right opens the assistant on any page.
        </p>

        <h2 className="bl-guide-h">Still stuck? Ask BookLinao</h2>
        <GuideChat />
      </main>
    </div>
  );
}