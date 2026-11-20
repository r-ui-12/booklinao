import Link from "next/link";
import PublicNav from "@/components/PublicNav";
import { supabaseServer } from "@/lib/supabaseServer";
import { searchBooks } from "@/lib/search";
import { coverColor, coverGlow } from "@/lib/cover";
import { getPatronSession } from "@/lib/patronSession";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

export default async function CatalogPage({ searchParams }) {
  const sp = await searchParams;
  const session = await getPatronSession();
  const q = (sp.q ?? "").toString();
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const term = q.replace(/[,()%]/g, " ").trim();
  const supabase = supabaseServer();

  let books = [];
  let count = 0;
  let mode = "browse";
  let error = null;

  if (term) {
    const res = await searchBooks(supabase, term);
    books = res.items;
    count = books.length;
    mode = res.mode;
    if (books.length === 0 && term.length >= 3) {
      await supabase.from("search_log").insert({ query: term.slice(0, 100), results: 0 });
    }
  } else {
    const from = (page - 1) * PAGE_SIZE;
    const { data, count: c, error: e } = await supabase
      .from("books")
      .select("book_id, title, author, genre, available_copies, total_copies", { count: "exact" })
      .order("title", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    books = data ?? [];
    count = c ?? 0;
    error = e;
  }

  const totalPages = term ? 1 : Math.max(1, Math.ceil(count / PAGE_SIZE));
  const pageHref = (p) => `/catalog?${new URLSearchParams({ page: String(p) })}`;

  return (
    <div className="bl-page">
      <PublicNav />
      <main className="bl-wrap">
        <div className="bl-cat-head">
          <span className="bl-eyebrow"><span className="bl-eyebrow-dot" />Bolinao Municipal Library</span>
          <h1 className="bl-title">Browse the catalog</h1>
          <p className="bl-cat-sub">Search by title, author, or describe what you want to read.</p>
        </div>

        <form className="bl-search-light">
          <input name="q" defaultValue={q} placeholder="Search by title, author, or describe what you want to read" />
          <button type="submit">Search</button>
        </form>
        {!session && (
          <p className="bl-notice">
            Want to reserve a book? <Link href="/register">Get a library card</Link> or <Link href="/signin">sign in</Link>.
            New here? <Link href="/guide">Take the tour</Link>.
          </p>
        )}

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
              <Link
                key={b.book_id}
                href={`/books/${b.book_id}`}
                className="bl-card"
                style={{ "--glow": coverGlow(b.title) }}
              >
                <div className="bl-cover" style={{ background: coverColor(b.title) }}>{b.title}</div>
                <div className="bl-card-body">
                  <p className="bl-card-title">{b.title}</p>
                  <p className="bl-card-author">{b.author}</p>
                  <span className={"bl-pill" + (available ? "" : " bl-pill-out")}>
                    {available ? "Available" : "Checked out"}
                  </span>
                  {b.via === "meaning" && (
                    <p className="mt-2 text-xs italic text-cyan-700">Similar in meaning</p>
                  )}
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