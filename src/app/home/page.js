import Link from "next/link";
import PublicNav from "@/components/PublicNav";
import StarField from "@/components/StarField";
import FloatingBooks from "@/components/FloatingBooks";
import { supabaseServer } from "@/lib/supabaseServer";
import { coverColor, coverGlow } from "@/lib/cover";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = supabaseServer();

  const [{ data: recent }, { count: total }, { count: available }] = await Promise.all([
    supabase
      .from("books")
      .select("book_id, title, author, available_copies")
      .order("date_added", { ascending: false })
      .limit(12),
    supabase.from("books").select("book_id", { count: "exact", head: true }),
    supabase.from("books").select("book_id", { count: "exact", head: true }).gt("available_copies", 0),
  ]);

  const floating = [...(recent ?? [])].sort(() => Math.random() - 0.5).slice(0, 6);
  const newest = (recent ?? []).slice(0, 6);

  return (
    <div className="bl-page">
      <PublicNav />

      <div className="bl-hero-wrap">
        <StarField />
        <div className="bl-hero">
          <div>
            <div className="bl-eyebrow">
              <span className="bl-eyebrow-dot" />
              Bolinao Municipal Library · Official Catalog
            </div>
            <h1>Find the right book, even when you don&apos;t know its name.</h1>
            <p className="bl-lead">
              Describe a topic, a feeling, or a story. Search finds books by meaning, then reserve with one click.
            </p>

            <form action="/catalog" className="bl-search">
              <input name="q" placeholder="Try: a story about grief and healing" />
              <button type="submit">Search</button>
            </form>

            <div className="bl-stats">
              <div className="bl-stat">
                <span className="bl-stat-num">{total ?? 0}</span>
                <span className="bl-stat-lbl">Titles</span>
              </div>
              <div className="bl-stat">
                <span className="bl-stat-num">{available ?? 0}</span>
                <span className="bl-stat-lbl">Available now</span>
              </div>
            </div>
          </div>

          <FloatingBooks books={floating} />
        </div>
      </div>

      <section className="bl-wrap">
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
                <p className="bl-card-author">{b.author}</p>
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