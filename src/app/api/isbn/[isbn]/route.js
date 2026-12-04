import { NextResponse } from "next/server";
import { cleanIsbn, isbnVariants } from "@/lib/isbn";

async function getJson(url) {
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5000) });
  if (!res.ok) return null;
  return res.json();
}

async function fromOpenLibrary(isbn) {
  const data = await getJson(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`);
  const b = data?.[`ISBN:${isbn}`];
  if (!b) return null;
  return {
    title: b.title ?? "",
    author: (b.authors ?? []).map((a) => a.name).join(", "),
    publisher: (b.publishers ?? []).map((p) => p.name).join(", "),
    year: parseInt((b.publish_date ?? "").match(/\d{4}/)?.[0]) || null,
    pages: b.number_of_pages ?? null,
    cover_url: b.cover?.medium ?? null,
    subjects: (b.subjects ?? []).slice(0, 8).map((s) => s.name),
    description: "",
    source: "openlibrary",
  };
}

async function fromGoogleBooks(isbn) {
  const data = await getJson(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`);
  const v = data?.items?.[0]?.volumeInfo;
  if (!v) return null;
  return {
    title: v.title ?? "",
    author: (v.authors ?? []).join(", "),
    publisher: v.publisher ?? "",
    year: parseInt((v.publishedDate ?? "").slice(0, 4)) || null,
    pages: v.pageCount ?? null,
    cover_url: v.imageLinks?.thumbnail?.replace("http://", "https://") ?? null,
    subjects: v.categories ?? [],
    description: v.description ?? "",
    source: "googlebooks",
  };
}

// Third source: Open Library's search index (finds books the first lookup misses)
async function fromOpenLibrarySearch(isbn) {
  const data = await getJson(
    `https://openlibrary.org/search.json?q=isbn:${isbn}&limit=1&fields=title,author_name,publisher,first_publish_year,number_of_pages_median,cover_i,subject`
  );
  const d = data?.docs?.[0];
  if (!d) return null;
  return {
    title: d.title ?? "",
    author: (d.author_name ?? []).join(", "),
    publisher: (d.publisher ?? []).slice(0, 2).join(", "),
    year: d.first_publish_year ?? null,
    pages: d.number_of_pages_median ?? null,
    cover_url: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
    subjects: (d.subject ?? []).slice(0, 8),
    description: "",
    source: "openlibrary-search",
  };
}

// Try every source for every ISBN form at the same time; earlier entries win.
async function lookup(isbn) {
  const providers = [fromOpenLibrary, fromGoogleBooks, fromOpenLibrarySearch];
  const jobs = isbnVariants(isbn).flatMap((v) => providers.map((p) => p(v).catch(() => null)));
  const results = await Promise.all(jobs);
  return results.find((b) => b && b.title) ?? null;
}

export async function GET(_req, { params }) {
  const { isbn: raw } = await params;
  const isbn = cleanIsbn(decodeURIComponent(raw || ""));

  if (!isbn) return NextResponse.json({ error: "Enter an ISBN first." }, { status: 400 });

  if (/^977\d{10}$/.test(isbn) || isbn.length === 8) {
    return NextResponse.json(
      { error: "That is a magazine or serial barcode (ISSN), not a book ISBN. Enter the details by hand." },
      { status: 400 }
    );
  }

  if (isbn.length !== 10 && isbn.length !== 13) {
    return NextResponse.json(
      {
        error:
          "That isn't a standard ISBN (10 or 13 digits). Older and locally published books often have none. Enter the details by hand. You can save without an ISBN.",
      },
      { status: 400 }
    );
  }

  try {
    const book = await lookup(isbn);
    if (!book) {
      return NextResponse.json({ error: "No match found. Enter the details by hand." }, { status: 404 });
    }
    return NextResponse.json({ isbn, ...book });
  } catch (e) {
    return NextResponse.json({ error: "Lookup service unreachable" }, { status: 502 });
  }
}