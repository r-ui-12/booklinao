import Link from "next/link";
import PublicNav from "@/components/PublicNav";
import StarField from "@/components/StarField";
import FloatingBooks from "@/components/FloatingBooks";
import EarthSection from "@/components/EarthSection";
import { supabaseServer } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = supabaseServer();

  const [{ data: pool }, { count: total }, { count: available }] = await Promise.all([
    supabase.from("books").select("book_id, title").order("date_added", { ascending: false }).limit(30),
    supabase.from("books").select("book_id", { count: "exact", head: true }),
    supabase.from("books").select("book_id", { count: "exact", head: true }).gt("available_copies", 0),
  ]);

  const floating = [...(pool ?? [])].sort(() => Math.random() - 0.5).slice(0, 6);

  return (
    <div style={{ background: "#000", color: "#111", minHeight: "100vh" }}>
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
              Search the library&apos;s catalog from anywhere, then visit us to borrow with your library card.
            </p>

            <form action="/catalog" className="bl-search">
              <input name="q" placeholder="Search by title, author, genre, or ISBN" />
              <button type="submit">Search</button>
            </form>

            <div className="bl-actions">
              <Link href="/catalog" className="bl-btn bl-btn-primary">📚 Browse the Catalog</Link>
              <Link href="/signin" className="bl-btn">🪪 Sign in</Link>
            </div>

            <div className="bl-stats">
              <div className="bl-stat">
                <span className="bl-stat-num">{total ?? 0}</span>
                <span className="bl-stat-lbl">Titles</span>
              </div>
              <div className="bl-stat">
                <span className="bl-stat-num">{available ?? 0}</span>
                <span className="bl-stat-lbl">Available</span>
              </div>
            </div>
          </div>

          <FloatingBooks books={floating} />
        </div>
      </div>

      <EarthSection />
    </div>
  );
}