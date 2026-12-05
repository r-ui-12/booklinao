import Link from "next/link";
import { redirect } from "next/navigation";
import PublicNav from "@/components/PublicNav";
import StarField from "@/components/StarField";
import FloatingBooks from "@/components/FloatingBooks";
import { getPatronSession } from "@/lib/patronSession";
import { supabaseServer } from "@/lib/supabaseServer";
import { coverColor, coverGlow } from "@/lib/cover";
import { formatAuthors } from "@/lib/authors";
import MiniCalendar from "@/components/MiniCalendar";
import { todayManila } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getPatronSession();
  if (!session) redirect("/signin");

  const supabase = supabaseServer();
  const [{ data: recent }, { data: loans }, { data: reservations }] = await Promise.all([
    supabase
      .from("books")
      .select("book_id, title, author, available_copies")
      .is("archived_at", null)
      .order("date_added", { ascending: false })
      .limit(12),
    supabase.from("loans").select("due_date").eq("patron_id", session.patronId).is("return_date", null),
    supabase
      .from("reservations")
      .select("status")
      .eq("patron_id", session.patronId)
      .in("status", ["Waiting", "Ready"]),
  ]);

  const floating = [...(recent ?? [])].sort(() => Math.random() - 0.5).slice(0, 6);
  const newest = (recent ?? []).slice(0, 6);
  const firstName = (session.name ?? "").trim().split(" ")[0] || "reader";
  const ready = (reservations ?? []).filter((r) => r.status === "Ready").length;
  const dues = {};
  for (const l of loans ?? []) dues[l.due_date] = (dues[l.due_date] ?? 0) + 1;
  const nextDue = (loans ?? []).map((l) => l.due_date).sort()[0];

  return (
    <div className="bl-page">
      <PublicNav />

      <div className="bl-hero-wrap">
        <StarField />
        <MiniCalendar today={todayManila()} dues={dues} />
        <div className="bl-hero">
          <div>
            <div className="bl-eyebrow">
              <span className="bl-eyebrow-dot" />
              Welcome back
            </div>
            <h1>Hello, {firstName}. What will you read next?</h1>
            <p className="bl-lead">
              Describe a topic, a feeling, or a story. Search finds books by meaning, then reserve with one click.
            </p>

            <form action="/catalog" className="bl-search">
              <input name="q" placeholder="Search by topic, title or feeling" />
              <button type="submit" className="bl-search-go" aria-label="Search">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              </button>
            </form>

            <div className="bl-stats">
              <div className="bl-stat">
                <span className="bl-stat-num">{loans?.length ?? 0}</span>
                <span className="bl-stat-lbl">Borrowed</span>
              </div>
              <div className="bl-stat">
                <span className="bl-stat-num">{reservations?.length ?? 0}</span>
                <span className="bl-stat-lbl">Reserved</span>
              </div>
              <div className="bl-stat">
                <span className="bl-stat-num">{nextDue ?? "—"}</span>
                <span className="bl-stat-lbl">Next due</span>
              </div>
            </div>
          </div>

          <FloatingBooks books={floating} />
        </div>
      </div>

      <section className="bl-wrap">
        {ready > 0 && (
          <p className="bl-notice">
            🎉 {ready} reserved book{ready === 1 ? " is" : "s are"} ready for pickup. Bring your ID to the library.{" "}
            <Link href="/account">See details</Link>
          </p>
        )}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Recently added</h2>
          <Link href="/catalog" style={{ color: "var(--primary)", fontWeight: 700, textDecoration: "none", fontSize: 14 }}>
            Browse the full catalog →
          </Link>
        </div>
        <div className="bl-grid">
          {newest.map((b) => (
            <Link key={b.book_id} href={`/books/${b.book_id}`} className="bl-card" style={{ "--glow": coverGlow(b.title) }}>
              <div className="bl-cover" style={{ background: coverColor(b.title) }}>{b.title}</div>
              <div className="bl-card-body">
                <p className="bl-card-title">{b.title}</p>
                <p className="bl-card-author">{formatAuthors(b.author)}</p>
                <span className={"bl-pill" + (b.available_copies > 0 ? "" : " bl-pill-out")}>
                  {b.available_copies > 0 ? "Available" : "Checked out"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}