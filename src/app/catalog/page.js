import Link from "next/link";
import PublicNav from "@/components/PublicNav";
import StarField from "@/components/StarField";
import FloatingBooks from "@/components/FloatingBooks";
import ChipsRow from "@/components/ChipsRow";
import { supabaseServer } from "@/lib/supabaseServer";
import { searchBooks } from "@/lib/search";
import { getPatronSession } from "@/lib/patronSession";
import { coverColor, coverGlow } from "@/lib/cover";
import { SECTIONS } from "@/lib/sections";
import { formatAuthors } from "@/lib/authors";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

export default async function CatalogPage({ searchParams }) {
  const sp = await searchParams;
  const session = await getPatronSession();
  const q = (sp.q ?? "").toString();
  const section = SECTIONS.includes(String(sp.section ?? "")) ? String(sp.section) : "";
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const term = q.replace(/[,()%]/g, " ").trim();
  const supabase = supabaseServer();

  // Visitors landing on the plain catalog get the hero first.
  const showHero = !session && !term && page === 1 && !section;

  let books = [];
  let count = 0;
  let mode = "browse";
  let error = null;

  if (term) {
    const res = await searchBooks(supabase, term);
    books = res.items;
    if (section && books.length) {
      const { data: inSec } = await supabase
        .from("books")
        .select("book_id")
        .in("book_id", books.map((b) => b.book_id))
        .contains("sections", [section]);
      const okIds = new Set((inSec ?? []).map((r) => r.book_id));
      books = books.filter((b) => okIds.has(b.book_id));
    }
    count = books.length;
    mode = res.mode;
    if (books.length === 0 && term.length >= 3) {
      await supabase.from("search_log").insert({ query: term.slice(0, 100), results: 0 });
    }
  } else {
    const from = (page - 1) * PAGE_SIZE;
        let browse = supabase
      .from("books")
      .select("book_id, title, author, genre, available_copies, total_copies", { count: "exact" })
      .is("archived_at", null)
      .order("title", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (section) browse = browse.contains("sections", [section]);
    const { data, count: c, error: e } = await browse;
    books = data ?? [];
    count = c ?? 0;
    error = e;
  }

  let floating = [];
  let availableCount = 0;
  if (showHero) {
    const [{ data: recent }, { count: avail }] = await Promise.all([
      supabase.from("books").select("book_id, title, author, available_copies").order("date_added", { ascending: false }).limit(12).is("archived_at", null),
      supabase.from("books").select("book_id", { count: "exact", head: true }).gt("available_copies", 0).is("archived_at", null),
    ]);
    floating = [...(recent ?? [])].sort(() => Math.random() - 0.5).slice(0, 6);
    availableCount = avail ?? 0;
  }

  const totalPages = term ? 1 : Math.max(1, Math.ceil(count / PAGE_SIZE));
  const pageHref = (p) => `/catalog?${new URLSearchParams({ ...(section ? { section } : {}), page: String(p) })}`;

  return (
    <div className="bl-page">
      <PublicNav />

      {showHero && (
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
                <button type="submit" className="bl-search-go" aria-label="Search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg></button>
              </form>
              <div className="bl-stats">
                <div className="bl-stat">
                  <span className="bl-stat-num">{count}</span>
                  <span className="bl-stat-lbl">Titles</span>
                </div>
                <div className="bl-stat">
                  <span className="bl-stat-num">{availableCount}</span>
                  <span className="bl-stat-lbl">Available now</span>
                </div>
              </div>
            </div>
            <FloatingBooks books={floating} />
          </div>
        </div>
      )}

      <main className="bl-wrap">
        {showHero ? (
          <h2 className="bl-title">Browse the catalog</h2>
        ) : (
          <>
            <div className="bl-cat-head">
              <span className="bl-eyebrow"><span className="bl-eyebrow-dot" />Bolinao Municipal Library</span>
              <h1 className="bl-title">Browse the catalog</h1>
              <p className="bl-cat-sub">Search by title, author, or describe what you want to read.</p>
            </div>
            <form className="bl-search-light">
              <input name="q" defaultValue={q} placeholder="Search by title, author, or describe what you want to read" />
              <button type="submit" className="bl-search-go" aria-label="Search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg></button>
            </form>
            {!session && (
              <p className="bl-notice">
                Want to reserve a book? <Link href="/register">Get a library card</Link> or <Link href="/signin">sign in</Link>.
                New here? <Link href="/guide">Take the tour</Link>.
              </p>
            )}
          </>
        )}

        <ChipsRow>
          {["", ...SECTIONS].map((s) => {
            const params = new URLSearchParams();
            if (term) params.set("q", term);
            if (s) params.set("section", s);
            const qs = params.toString();
            return (
              <Link key={s || "all"} href={`/catalog${qs ? `?${qs}` : ""}`} className={"bl-chip" + (s === section ? " on" : "")}>
                {s || "All books"}
              </Link>
            );
          })}
        </ChipsRow>

        <p className="bl-meta">
          Showing <strong>{count}</strong> book{count === 1 ? "" : "s"}
          {term && <> for &ldquo;{term}&rdquo;</>}
          {term && mode === "meaning" && <> · matched by title and by meaning</>}
          {term && mode === "keyword" && <> · keyword match only</>}
          {totalPages > 1 && <> · page {page} of {totalPages}</>}
        </p>

        {error && <p className="bl-error">Could not load books: {error.message}</p>}
        {books.length === 0 && !error && <p className="bl-empty">No books found. Try describing the topic in different words.</p>}

        <div className="bl-grid">
          {books.map((b) => {
            const available = b.available_copies > 0;
            return (
              <Link key={b.book_id} href={`/books/${b.book_id}`} className="bl-card" style={{ "--glow": coverGlow(b.title) }}>
                <div className="bl-cover" style={{ background: coverColor(b.title) }}>{b.title}</div>
                <div className="bl-card-body">
                  <p className="bl-card-title">{b.title}</p>
                  <p className="bl-card-author">{formatAuthors(b.author)}</p>
                  <span className={"bl-pill" + (available ? "" : " bl-pill-out")}>
                    {available ? "Available" : "Checked out"}
                  </span>
                  {b.via === "meaning" && <p className="mt-2 text-xs italic text-cyan-700">Similar in meaning</p>}
                </div>
              </Link>
            );
          })}
        </div>

        {totalPages > 1 && (
          <div className="bl-pager">
            {page > 1 ? <Link href={pageHref(page - 1)}>← Previous</Link> : <span />}
            {page < totalPages ? <Link href={pageHref(page + 1)}>Next →</Link> : <span />}
          </div>
        )}
      </main>
    </div>
  );
}