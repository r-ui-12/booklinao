"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { todayManila, addDays } from "@/lib/dates";
import { changeCopies } from "@/lib/copies";
import { releaseCopy, nowStamp } from "@/lib/reservations";
import { POLICY, maxLoansFor, onProbation, patronAfterReturn, renewedDue } from "@/lib/policy";

export async function checkoutBook(patronId, bookId) {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "Your session expired. Please sign in again." };
  }
  if (!patronId || !bookId) {
    return { ok: false, message: "Choose a patron and a book first." };
  }

  const supabase = supabaseServer();
  const today = todayManila();

  const { data: patron } = await supabase
    .from("patrons")
    .select("patron_id, full_name, status, id_verified_in_person, probation_until, clean_return_streak")
    .eq("patron_id", patronId)
    .maybeSingle();
  if (!patron) {
    return { ok: false, message: "That patron was not found." };
  }
  if (patron.id_verified_in_person === false) {
    return { ok: false, message: `${patron.full_name} registered online. Check their original ID at the desk, then press "Confirm ID checked" before checking out.` };
  }
  if (patron.status !== "Active") {
    return { ok: false, message: `This library card is not active (status: ${patron.status}).` };
  }

  const { data: book } = await supabase
    .from("books")
    .select("book_id, title, available_copies, archived_at")
    .eq("book_id", bookId)
    .maybeSingle();
  if (!book || book.archived_at) {
    return { ok: false, message: "That book was not found." };
  }

  const { data: active } = await supabase
    .from("loans")
    .select("book_id, due_date")
    .eq("patron_id", patron.patron_id)
    .is("return_date", null);

  if (active?.some((l) => l.due_date < today)) {
    return { ok: false, message: `${patron.full_name} has an overdue book. It must be returned before borrowing again.` };
  }
  if ((active?.length ?? 0) >= maxLoansFor(patron)) {
    return {
      ok: false,
      message: onProbation(patron)
        ? `${patron.full_name} is on probation (1 book at a time) until they make 3 on-time returns or the month ends.`
        : `${patron.full_name} has reached the limit of ${POLICY.MAX_ACTIVE_LOANS} books.`,
    };
  }
  if (active?.some((l) => l.book_id === book.book_id)) {
    return { ok: false, message: `${patron.full_name} already has this book borrowed.` };
  }

  // Is a copy being held for this patron?
  const { data: hold } = await supabase
    .from("reservations")
    .select("reservation_id")
    .eq("patron_id", patron.patron_id)
    .eq("book_id", book.book_id)
    .eq("status", "Ready")
    .limit(1);
  const holdId = hold?.[0]?.reservation_id ?? null;

  if (!holdId) {
    if (book.available_copies < 1) {
      return {
        ok: false,
        message: `No copies of "${book.title}" are available right now. The patron can reserve it on the website.`,
      };
    }
    const taken = await changeCopies(supabase, book.book_id, -1);
    if (!taken.ok) {
      return { ok: false, message: "That book was just checked out by someone else. Please try again." };
    }
  }

  const due = addDays(today, POLICY.LOAN_DAYS);
  const { error } = await supabase.from("loans").insert({
    book_id: book.book_id,
    patron_id: patron.patron_id,
    processed_by: session.staffId,
    borrow_date: today,
    due_date: due,
    status: "Borrowed",
    borrowed_at: nowStamp(),
  });

  if (error) {
    if (!holdId) await changeCopies(supabase, book.book_id, +1);
    return { ok: false, message: `Could not record the loan: ${error.message}` };
  }

  if (holdId) {
    await supabase.from("reservations").update({ status: "Fulfilled" }).eq("reservation_id", holdId);
  }

  revalidatePath("/admin/circulation");
  revalidatePath("/admin/reservations");
  return {
    ok: true,
    message: `Checked out "${book.title}" to ${patron.full_name}. Due ${due}.${holdId ? " (Reservation fulfilled.)" : ""}`,
  };
}

export async function returnLoan(loanId, prevState, formData) {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "Your session expired. Please sign in again." };
  }

  const supabase = supabaseServer();

  const { data: loan } = await supabase
    .from("loans")
    .select("loan_id, book_id, patron_id, due_date, return_date")
    .eq("loan_id", loanId)
    .maybeSingle();
  if (!loan) return { ok: false, message: "Loan not found." };
  if (loan.return_date) return { ok: false, message: "This loan was already returned." };

  const today = todayManila();
  const { data: updated, error } = await supabase
    .from("loans")
    .update({ return_date: today, status: "Returned" })
    .eq("loan_id", loanId)
    .is("return_date", null)
    .select("loan_id");

  if (error || !updated?.length) {
    return { ok: false, message: `Could not mark as returned${error ? `: ${error.message}` : "."}` };
  }

  // Probation / rehabilitation
  const { data: patron } = await supabase
    .from("patrons")
    .select("patron_id, probation_until, clean_return_streak")
    .eq("patron_id", loan.patron_id)
    .maybeSingle();
  let note = "";
  if (patron) {
    const wasOnProbation = onProbation(patron);
    const changes = patronAfterReturn(patron, loan, today);
    await supabase.from("patrons").update(changes).eq("patron_id", patron.patron_id);
    if (today > loan.due_date) note = " Late return: patron is now on 1-month probation (1 book at a time).";
    else if (wasOnProbation && changes.probation_until === null) note = " Probation cleared. Borrowing limit is back to 3 books.";
    else if (wasOnProbation) note = ` On-time return ${changes.clean_return_streak} of ${POLICY.CLEAN_RETURNS_TO_CLEAR} to clear probation.`;
  }

  const result = await releaseCopy(supabase, loan.book_id);

  revalidatePath("/admin/circulation");
  revalidatePath("/admin/reservations");
  return {
    ok: true,
    message: (result === "held" ? "Returned. The copy is now held for the next person in line." : "Returned.") + note,
  };
}

export async function idStatus(patronId) {
  const session = await getSession();
  if (!session) return null;
  const { data } = await supabaseServer()
    .from("patrons")
    .select("id_verified_in_person")
    .eq("patron_id", patronId)
    .maybeSingle();
  return data ? data.id_verified_in_person !== false : null;
}

export async function confirmIdChecked(patronId) {
  const session = await getSession();
  if (!session) return { ok: false, message: "Please sign in again." };
  const { error } = await supabaseServer()
    .from("patrons")
    .update({ id_verified_in_person: true })
    .eq("patron_id", patronId);
  return error ? { ok: false, message: error.message } : { ok: true };
}

export async function renewLoan(loanId) {
  const session = await getSession();
  if (!session) return { ok: false, message: "Please sign in again." };
  const supabase = supabaseServer();
  const { data: loan } = await supabase
    .from("loans")
    .select("loan_id, borrow_date, due_date, return_date, renewals")
    .eq("loan_id", loanId)
    .maybeSingle();
  if (!loan) return { ok: false, message: "Loan not found." };
  const due = renewedDue(loan);
  if (!due) return { ok: false, message: "Cannot renew: already renewed, overdue, or returned." };
  await supabase.from("loans").update({ due_date: due, renewals: (loan.renewals || 0) + 1 }).eq("loan_id", loanId);
  revalidatePath("/admin/circulation");
  return { ok: true, message: `Renewed. New due date: ${due} (7 days from checkout).` };
}

export async function logVisit(patronId) {
  const session = await getSession();
  if (!session) return { ok: false, message: "Please sign in again." };
  if (!patronId) return { ok: false, message: "No patron selected." };
  const { error } = await supabaseServer()
    .from("library_visits")
    .upsert(
      { patron_id: patronId, visit_date: todayManila() },
      { onConflict: "patron_id,visit_date", ignoreDuplicates: true }
    );
  return error ? { ok: false, message: error.message } : { ok: true };
}