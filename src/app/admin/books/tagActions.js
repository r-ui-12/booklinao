"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { classifyBooks } from "@/lib/tagSections";

const BATCH = 25;

async function countUntagged(supabase) {
  const { count } = await supabase
    .from("books")
    .select("book_id", { count: "exact", head: true })
    .eq("sections_source", "default")
    .is("archived_at", null);
  return count ?? 0;
}

export async function tagNextBatch() {
  if (!(await getSession())) return { ok: false, message: "Your session expired. Please sign in again." };
  const supabase = supabaseServer();

  const { data: books, error } = await supabase
    .from("books")
    .select("book_id, title, author, publisher, call_class, genre, description")
    .eq("sections_source", "default")
    .is("archived_at", null)
    .order("date_added", { ascending: false })
    .limit(BATCH);
  if (error) return { ok: false, message: error.message };
  if (!books?.length) return { ok: true, done: 0, remaining: 0 };

  let result;
  try {
    result = await classifyBooks(books);
  } catch (e) {
    return { ok: false, message: e?.message ?? "AI tagging failed." };
  }

  const groups = new Map();
  for (const b of books) {
    const secs = result.get(b.book_id) ?? ["General circulation"];
    const key = JSON.stringify(secs);
    if (!groups.has(key)) groups.set(key, { sections: secs, ids: [] });
    groups.get(key).ids.push(b.book_id);
  }

  for (const g of groups.values()) {
    const { error: e } = await supabase
      .from("books")
      .update({ sections: g.sections, sections_source: "ai" })
      .in("book_id", g.ids);
    if (e) return { ok: false, message: e.message };
  }

  revalidatePath("/admin/books");
  return { ok: true, done: books.length, remaining: await countUntagged(supabase) };
}