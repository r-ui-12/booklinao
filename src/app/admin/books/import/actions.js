"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { todayManila } from "@/lib/dates";
import { indexMissing } from "@/lib/indexBooks";
import { cleanSections } from "@/lib/sections";

export async function importBooks(rows, sections) {
  const session = await getSession();
  if (!session) return { ok: false, message: "Your session expired. Please sign in again." };
  if (!Array.isArray(rows) || rows.length === 0) return { ok: false, message: "No rows to import." };
  if (rows.length > 100) return { ok: false, message: "Import at most 100 rows at a time." };

    const txt = (v, n) => String(v ?? "").trim().slice(0, n);
  const num = (v) => {
    const n = parseInt(v, 10);
    return Number.isInteger(n) && n > 0 ? n : null;
  };

  const clean = rows
    .map((r) => ({
      accession: txt(r.accession, 40),
      title: txt(r.title, 300),
      author: txt(r.author, 200),
      year: parseInt(r.year, 10),
      date_received: /^\d{4}-\d{2}-\d{2}$/.test(txt(r.date_received, 10)) ? txt(r.date_received, 10) : null,
      call_class: txt(r.call_class, 40) || null,
      edition: txt(r.edition, 60) || null,
      volumes: num(r.volumes),
      pages: num(r.pages),
      source_of_fund: txt(r.source_of_fund, 80) || null,
      cost_price: txt(r.cost_price, 40) || null,
      publisher: txt(r.publisher, 200) || null,
      remarks: txt(r.remarks, 300) || null,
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
      date_received: r.date_received,
      call_class: r.call_class,
      edition: r.edition,
      volumes: r.volumes,
      pages: r.pages,
      source_of_fund: r.source_of_fund,
      cost_price: r.cost_price,
      publisher: r.publisher,
      sections: cleanSections(sections),
      sections_source: JSON.stringify(cleanSections(sections)) === '["General circulation"]' ? "default" : "staff",
      remarks: r.remarks,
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