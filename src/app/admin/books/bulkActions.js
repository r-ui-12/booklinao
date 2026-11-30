"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { SECTIONS } from "@/lib/sections";

const chunks = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));

export async function setSections(prevState, formData) {
  if (!(await getSession())) return { ok: false, message: "Your session expired. Please sign in again." };

  const ids = formData.getAll("ids").map(String);
  const section = String(formData.get("section") ?? "");
  const mode = String(formData.get("mode") ?? "");
  if (!ids.length) return { ok: false, message: "Tick at least one book first." };
  if (!["set", "add", "remove", "confirm", "confirmdesc"].includes(mode)) return { ok: false, message: "Press one of the action buttons." };

  const supabase = supabaseServer();

  if (mode === "confirm") {
    for (const part of chunks(ids, 50)) {
      const { error } = await supabase.from("books").update({ sections_source: "staff" }).in("book_id", part);
      if (error) return { ok: false, message: error.message };
    }
    revalidatePath("/admin/books");
    return { ok: true, message: `Marked ${ids.length} book(s) as correct.` };
  }

    if (mode === "confirmdesc") {
    for (const part of chunks(ids, 50)) {
      const { error } = await supabase
        .from("books")
        .update({ description_source: "staff" })
        .in("book_id", part)
        .eq("description_source", "ai");
      if (error) return { ok: false, message: error.message };
    }
    revalidatePath("/admin/books");
    return { ok: true, message: `Marked descriptions as correct for ${ids.length} book(s).` };
  }

  if (!SECTIONS.includes(section)) return { ok: false, message: "Choose a section." };

  const rows = [];
  for (const part of chunks(ids, 50)) {
    const { data, error } = await supabase.from("books").select("book_id, sections").in("book_id", part);
    if (error) return { ok: false, message: error.message };
    rows.push(...(data ?? []));
  }

  const groups = new Map();
  for (const b of rows) {
    const cur = Array.isArray(b.sections) ? b.sections : [];
    let next;
    if (mode === "set") next = [section];
    else if (mode === "add") next = cur.includes(section) ? cur : [...cur, section];
    else next = cur.filter((s) => s !== section);
    if (!next.length) next = ["General circulation"];

    const key = JSON.stringify(next);
    if (!groups.has(key)) groups.set(key, { sections: next, ids: [] });
    groups.get(key).ids.push(b.book_id);
  }

  for (const g of groups.values()) {
    for (const part of chunks(g.ids, 50)) {
      const { error } = await supabase.from("books").update({ sections: g.sections, sections_source: "staff" }).in("book_id", part);
      if (error) return { ok: false, message: error.message };
    }
  }

  revalidatePath("/admin/books");
  const verb = mode === "set" ? "Set" : mode === "add" ? "Added" : "Removed";
  return { ok: true, message: `${verb} ${section} for ${rows.length} book(s).` };
}