"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { indexMissing } from "@/lib/indexBooks";
import { cleanIsbn } from "@/lib/isbn";

export async function deleteBook(bookId, prevState, formData) {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "Your session expired. Please sign in again." };
  }

  const supabase = supabaseServer();

  const { count: active } = await supabase
    .from("loans")
    .select("loan_id", { count: "exact", head: true })
    .eq("book_id", bookId)
    .is("return_date", null);

  if (active > 0) {
    return { ok: false, message: `Can't delete: ${active} cop${active === 1 ? "y is" : "ies are"} currently borrowed.` };
  }

  const { error } = await supabase.from("books").delete().eq("book_id", bookId);
  if (error) {
    return {
      ok: false,
      message: `Could not delete (books with loan or reservation history can't be removed): ${error.message}`,
    };
  }

  revalidatePath("/admin/books");
  return { ok: true, message: "Deleted." };
}

export async function updateBook(bookId, prevState, formData) {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "Your session expired. Please sign in again." };
  }

  const get = (k) => (formData.get(k) ?? "").toString().trim();

  const title = get("title");
  const author = get("author");
  const isbn = cleanIsbn(get("isbn"));
  const copies = parseInt(get("total_copies"), 10);
  const year = parseInt(get("publication_year"), 10);

  if (!title || !author) {
    return { ok: false, message: "Title and author are required." };
  }
  if (!Number.isInteger(copies) || copies < 1) {
    return { ok: false, message: "Copies must be a whole number of at least 1." };
  }

  const supabase = supabaseServer();

  const { data: current } = await supabase
    .from("books")
    .select("total_copies, available_copies")
    .eq("book_id", bookId)
    .maybeSingle();

  if (!current) {
    return { ok: false, message: "This book no longer exists." };
  }

  const out = current.total_copies - current.available_copies;
  if (copies < out) {
    return { ok: false, message: `${out} cop${out === 1 ? "y is" : "ies are"} currently borrowed, so total copies can't go below ${out}.` };
  }

  if (isbn) {
    const { data: dup } = await supabase
      .from("books")
      .select("title")
      .eq("isbn", isbn)
      .neq("book_id", bookId)
      .maybeSingle();
    if (dup) {
      return { ok: false, message: `Another book already uses this ISBN: "${dup.title}".` };
    }
  }

  const { error } = await supabase
    .from("books")
    .update({
      isbn: isbn || null,
      title,
      author,
      publisher: get("publisher") || null,
      publication_year: Number.isInteger(year) ? year : null,
      genre: get("genre") || null,
      description: get("description") || null,
      accession_number: get("accession_number") || null,
      total_copies: copies,
      available_copies: copies - out,
      search_embedding: null,
    })
    .eq("book_id", bookId);

  if (error) {
    return { ok: false, message: `Could not save: ${error.message}` };
  }

  revalidatePath("/admin/books");
  try { await indexMissing(supabase); } catch (e) { console.error("Indexing failed:", e); }
  redirect("/admin/books");
}