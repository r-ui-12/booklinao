"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { cleanIsbn } from "@/lib/isbn";
import { describeBooks } from "@/lib/describeBooks";

const BATCH = 15;

const clean = (raw) => String(raw ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 700);
const norm = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const tokens = (s) => norm(s).split(" ").filter((w) => w.length > 2);

async function googleSearch(q) {
  try {
    const apiKey = process.env.GOOGLE_BOOKS_API_KEY ? `&key=${process.env.GOOGLE_BOOKS_API_KEY}` : "";
    const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${q}&maxResults=5${apiKey}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    return (await res.json()).items ?? [];
  } catch {
    return [];
  }
}

async function googleByIsbn(isbn) {
  const items = await googleSearch(`isbn:${isbn}`);
  return clean(items[0]?.volumeInfo?.description);
}

async function googleByTitle(title, author) {
  const a = String(author ?? "").trim();
  const surname = a.includes(",") ? a.split(",")[0].trim() : a.split(/\s+/).pop() ?? "";
  const q =
    `intitle:${encodeURIComponent(`"${title}"`)}` + (surname ? `+inauthor:${encodeURIComponent(surname)}` : "");

  const items = await googleSearch(q);
  const wanted = tokens(title);
  if (!wanted.length) return "";

  for (const it of items) {
    const v = it.volumeInfo ?? {};
    const desc = clean(v.description);
    if (desc.length < 40) continue;

    const have = new Set(tokens(v.title));
    const hit = wanted.filter((w) => have.has(w)).length;
    if (hit / wanted.length < 0.8) continue;

    if (surname && !norm((v.authors ?? []).join(" ")).includes(norm(surname))) continue;
    return desc;
  }
  return "";
}

async function countRemaining(supabase) {
  const { count } = await supabase
    .from("books")
    .select("book_id", { count: "exact", head: true })
    .eq("description_source", "none")
    .is("archived_at", null);
  return count ?? 0;
}

export async function describeNextBatch() {
  if (!(await getSession())) return { ok: false, message: "Your session expired. Please sign in again." };
  const supabase = supabaseServer();

  const { data: books, error } = await supabase
    .from("books")
    .select("book_id, title, author, isbn, publisher, publication_year, call_class, genre")
    .eq("description_source", "none")
    .is("archived_at", null)
    .order("date_added", { ascending: false })
    .limit(BATCH);
  if (error) return { ok: false, message: error.message };
  if (!books?.length) return { ok: true, done: 0, remaining: 0, lookup: 0, ai: 0, unknown: 0 };

  const updates = [];

  const looked = await Promise.all(
    books.map(async (b) => {
      const isbn = cleanIsbn(b.isbn ?? "");
      let d = isbn.length === 10 || isbn.length === 13 ? await googleByIsbn(isbn) : "";
      if (!d) d = await googleByTitle(b.title, b.author);
      return d;
    })
  );

  const rest = [];
  books.forEach((b, i) => {
    if (looked[i]) updates.push({ id: b.book_id, description: looked[i], source: "lookup" });
    else rest.push(b);
  });

  let aiError = "";
  if (rest.length) {
    try {
      const out = await describeBooks(rest);
      for (const b of rest) {
        const d = out.get(b.book_id) ?? "";
        updates.push({ id: b.book_id, description: d, source: d ? "ai" : "unknown" });
      }
    } catch (e) {
      aiError = e?.message ?? "AI description failed.";
    }
  }

  for (const u of updates) {
    const patch = { description_source: u.source };
    if (u.description) {
      patch.description = u.description;
      patch.search_embedding = null;
    }
    const { error: e } = await supabase.from("books").update(patch).eq("book_id", u.id);
    if (e) return { ok: false, message: e.message };
  }

  revalidatePath("/admin/books");
  if (aiError) return { ok: false, message: `${aiError} (${updates.length} book(s) were saved before the error.)` };

  return {
    ok: true,
    done: updates.length,
    remaining: await countRemaining(supabase),
    lookup: updates.filter((u) => u.source === "lookup").length,
    ai: updates.filter((u) => u.source === "ai").length,
    unknown: updates.filter((u) => u.source === "unknown").length,
  };
}

export async function saveDescription(bookId, prevState, formData) {
  if (!(await getSession())) return { ok: false, message: "Your session expired. Please sign in again." };

  const description = String(formData.get("description") ?? "").trim().slice(0, 1500);
  if (!description) return { ok: false, message: "Write a description first." };

  const { error } = await supabaseServer()
    .from("books")
    .update({ description, description_source: "staff", search_embedding: null })
    .eq("book_id", bookId);
  if (error) return { ok: false, message: error.message };

  revalidatePath("/admin/books");
  revalidatePath("/admin/books/descriptions");
  return { ok: true, message: "Saved." };
}