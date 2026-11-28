"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";

const expired = { ok: false, message: "Your session expired. Please sign in again." };

function refresh() {
  for (const p of ["/admin/books", "/admin/books/archive", "/catalog", "/home"]) revalidatePath(p);
}

export async function archiveBook(bookId, prevState, formData) {
  if (!(await getSession())) return expired;
  const supabase = supabaseServer();

  const { count: borrowed } = await supabase
    .from("loans").select("loan_id", { count: "exact", head: true })
    .eq("book_id", bookId).is("return_date", null);
  if (borrowed > 0) return { ok: false, message: "Can't archive: a copy is currently borrowed." };

  const { count: holds } = await supabase
    .from("reservations").select("reservation_id", { count: "exact", head: true })
    .eq("book_id", bookId).in("status", ["Waiting", "Ready"]);
  if (holds > 0) return { ok: false, message: "Can't archive: the book has active reservations." };

  const reason = String(formData?.get("reason") ?? "Other").slice(0, 60);
  const { error } = await supabase
    .from("books").update({ archived_at: new Date().toISOString(), archive_reason: reason }).eq("book_id", bookId);
  if (error) return { ok: false, message: error.message };
  refresh();
  return { ok: true };
}

export async function restoreBook(bookId) {
  if (!(await getSession())) return expired;
  const { error } = await supabaseServer()
    .from("books").update({ archived_at: null, archive_reason: null }).eq("book_id", bookId);
  if (error) return { ok: false, message: error.message };
  refresh();
  return { ok: true };
}

// Permanent delete: only for archived books with no loan history.
export async function deleteArchivedBook(bookId) {
  if (!(await getSession())) return expired;
  const supabase = supabaseServer();
  const { count: history } = await supabase
    .from("loans").select("loan_id", { count: "exact", head: true }).eq("book_id", bookId);
  if (history > 0) {
    return { ok: false, message: "This book has loan history. Keep it archived so reports stay accurate." };
  }
  const { error } = await supabase
    .from("books").delete().eq("book_id", bookId).not("archived_at", "is", null);
  if (error) return { ok: false, message: error.message };
  refresh();
  return { ok: true };
}