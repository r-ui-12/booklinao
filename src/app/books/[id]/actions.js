"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getPatronSession } from "@/lib/patronSession";
import { changeCopies } from "@/lib/copies";
import { nowStamp, renumberQueue, HOLD_DAYS } from "@/lib/reservations";
import { POLICY } from "@/lib/policy";

export async function reserveBook(bookId, prevState, formData) {
  const session = await getPatronSession();
  if (!session) {
    return { ok: false, message: "Please sign in to reserve a book." };
  }

  const supabase = supabaseServer();

  const { data: patron } = await supabase
    .from("patrons")
    .select("patron_id, status, id_verified_in_person")
    .eq("patron_id", session.patronId)
    .maybeSingle();
  if (!patron || patron.status !== "Active") {
    return { ok: false, message: "Your library card is not active. Please see the librarian." };
  }

  const { data: book } = await supabase
    .from("books")
    .select("book_id, available_copies, archived_at")
    .eq("book_id", bookId)
    .maybeSingle();
  if (!book || book.archived_at) {
    return { ok: false, message: "This book is no longer in the catalog." };
  }

  const { data: onLoan } = await supabase
    .from("loans")
    .select("loan_id")
    .eq("patron_id", patron.patron_id)
    .eq("book_id", book.book_id)
    .is("return_date", null)
    .limit(1);
  if (onLoan?.length) {
    return { ok: false, message: "You already have this book borrowed." };
  }

  const { data: mine } = await supabase
    .from("reservations")
    .select("book_id")
    .eq("patron_id", patron.patron_id)
    .in("status", ["Waiting", "Ready"]);
  if (mine?.some((r) => r.book_id === book.book_id)) {
    return { ok: false, message: "You already have a reservation for this book." };
  }

  const limit = patron.id_verified_in_person === false ? 1 : POLICY.MAX_ACTIVE_RESERVATIONS;
  if ((mine?.length ?? 0) >= limit) {
      return {
        ok: false,
        message:
          limit === 1
            ? "You can reserve one book until the librarian checks your ID at your first pickup."
            : `You can have at most ${POLICY.MAX_ACTIVE_RESERVATIONS} active reservations.`,
      };
    }

  const { count: waiting } = await supabase
    .from("reservations")
    .select("reservation_id", { count: "exact", head: true })
    .eq("book_id", book.book_id)
    .eq("status", "Waiting");

  let status = "Waiting";
  let position = (waiting ?? 0) + 1;

  if ((waiting ?? 0) === 0 && book.available_copies > 0) {
    const taken = await changeCopies(supabase, book.book_id, -1);
    if (taken.ok) {
      status = "Ready";
      position = 0;
    }
  }

  const stamp = nowStamp();
  const { error } = await supabase.from("reservations").insert({
    book_id: book.book_id,
    patron_id: patron.patron_id,
    reservation_date: stamp,
    queue_position: position,
    status,
    notified_date: status === "Ready" ? stamp : null,
  });

  if (error) {
    if (status === "Ready") await changeCopies(supabase, book.book_id, +1);
    return { ok: false, message: `Could not reserve: ${error.message}` };
  }

  if (status === "Waiting") await renumberQueue(supabase, book.book_id);

  revalidatePath(`/books/${bookId}`);
  revalidatePath("/account");
  revalidatePath("/admin/reservations");

  return {
    ok: true,
    message:
      status === "Ready"
        ? `Reserved! A copy is held for you for ${HOLD_DAYS} days.`
        : `Reserved! You are number ${position} in line.`,
  };
}