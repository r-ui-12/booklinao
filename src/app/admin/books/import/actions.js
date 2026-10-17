"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { todayManila } from "@/lib/dates";
import { indexMissing } from "@/lib/indexBooks";

export async function importBooks(rows) {
  const session = await getSession();
  if (!session) return { ok: false, message: "Your session expired. Please sign in again." };
  if (!Array.isArray(rows) || rows.length === 0) return { ok: false, message: "No rows to import." };
  if (rows.length > 100) return { ok: false, message: "Import at most 100 rows at a time." };

  const clean = rows
    .map((r) => ({
      accession: String(r.accession ?? "").trim().slice(0, 40),
      title: String(r.title ?? "").trim().slice(0, 300),
      author: String(r.author ?? "").trim().slice(0, 200),
      year: parseInt(r.year, 10),
    }))
    .filter((r) => r.title && r.author);

  if (!clean.length) return { ok: false, message: "Each row needs a title and an author." };

  const supabase = supabaseServer();

  const accs = clean.map((r) => r.accession).filter(Boolean);
  const titles = [...new Set(clean.map((r) => r.title))];

  const [{ data: accRows }, { data: titleRows }] = await Promise.all([
    accs.length
      ? supabase.from("books").select("accession_number").in("accession_number", accs)
      : { data: [] },
    supabase.from("books").select("title, author").in("title", titles),
  ]);

  const takenAcc = new Set((accRows ?? []).map((b) => b.accession_number));
  const seen = new Set((titleRows ?? []).map((b) => `${b.title}|${b.author}`.toLowerCase()));

  const toInsert = [];
  let skipped = 0;
  for (const r of clean) {
    const key = `${r.title}|${r.author}`.toLowerCase();
    if ((r.accession && takenAcc.has(r.accession)) || seen.has(key)) {
      skipped++;
      continue;
    }
    seen.add(key);
    if (r.accession) takenAcc.add(r.accession);
    toInsert.push({
      title: r.title,
      author: r.author,
      accession_number: r.accession || null,
      publication_year: Number.isInteger(r.year) ? r.year : null,
      total_copies: 1,
      available_copies: 1,
      status: "Available",
      date_added: todayManila(),
    });
  }

  if (!toInsert.length) {
    return { ok: false, message: `Nothing imported: all ${skipped} row(s) already exist.` };
  }

  const { error } = await supabase.from("books").insert(toInsert);
  if (error) return { ok: false, message: `Could not import: ${error.message}` };

  await indexMissing(supabase, 5);
  revalidatePath("/admin/books");
  return {
    ok: true,
    message: `Imported ${toInsert.length} book(s)${skipped ? `, skipped ${skipped} duplicate(s)` : ""}.`,
  };
}