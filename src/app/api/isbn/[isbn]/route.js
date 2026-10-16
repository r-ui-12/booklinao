import { NextResponse } from "next/server";
import { cleanIsbn } from "@/lib/isbn";

async function fromOpenLibrary(isbn) {
  const res = await fetch(
    `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`,
    { cache: "no-store" }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const b = data[`ISBN:${isbn}`];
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
  const res = await fetch(
    `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`,
    { cache: "no-store" }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const v = data.items?.[0]?.volumeInfo;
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

export async function GET(_req, { params }) {
  const { isbn: raw } = await params;
  const isbn = cleanIsbn(decodeURIComponent(raw || ""));

  if (!isbn) {
    return NextResponse.json({ error: "Enter an ISBN first." }, { status: 400 });
  }

  if (isbn.length !== 10 && isbn.length !== 13) {
    return NextResponse.json(
      {
        error:
          "That isn't a standard ISBN (those have 10 or 13 digits). Older and locally published books often have none. Enter the details by hand. You can save without an ISBN.",
      },
      { status: 400 }
    );
  }

  try {
    const book = (await fromOpenLibrary(isbn)) || (await fromGoogleBooks(isbn));
    if (!book) {
      return NextResponse.json(
        { error: "No match found. Enter the details by hand." },
        { status: 404 }
      );
    }
    return NextResponse.json({ isbn, ...book });
  } catch (e) {
    return NextResponse.json({ error: "Lookup service unreachable" }, { status: 502 });
  }
}