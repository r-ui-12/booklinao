"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { SECTIONS } from "@/lib/sections";

export async function setSections(prevState, formData) {
  if (!(await getSession())) return { ok: false, message: "Your session expired. Please sign in again." };

  const ids = formData.getAll("ids").map(String);
  const section = String(formData.get("section") ?? "");
  if (!ids.length) return { ok: false, message: "Tick at least one book first." };
  if (!SECTIONS.includes(section)) return { ok: false, message: "Choose a section." };

  const { error } = await supabaseServer().from("books").update({ section }).in("book_id", ids);
  if (error) return { ok: false, message: error.message };

  revalidatePath("/admin/books");
  return { ok: true, message: `Moved ${ids.length} book(s) to ${section}.` };
}