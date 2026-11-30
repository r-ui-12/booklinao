"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { cleanIsbn } from "@/lib/isbn";
import { describeBooks } from "@/lib/describeBooks";

const BATCH = 15;

async function googleDescription(isbn) {
  try {
    const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return "";
    const data = await res.json();
    const raw = String(data.items?.[0]?.volumeInfo?.description ?? "");
    return raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 700);
  } catch {
    return "";
  }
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
      return isbn.length === 10 || isbn.length === 13 ? await googleDescription(isbn) : "";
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