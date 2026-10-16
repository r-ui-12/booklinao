import { changeCopies } from "@/lib/copies";

// How many days a "Ready" reservation is held for the patron.
export const HOLD_DAYS = 3;

// Timestamp used for reservation_date / notified_date.
export function nowStamp() {
  return new Date().toISOString();
}

// Turns a stored timestamp string back into a Date.
// Strings with no timezone are treated as UTC, which matches what nowStamp() writes.
export function parseStamp(value) {
  if (value instanceof Date) return value;
  const s = String(value).trim().replace(" ", "T");
  const hasZone = /(Z|[+-]\d{2}(:?\d{2})?)$/.test(s);
  return new Date(hasZone ? s : `${s}Z`);
}

// Re-numbers the "Waiting" queue for a book as 1, 2, 3... in order of reservation_date.
export async function renumberQueue(supabase, bookId) {
  const { data: waiting, error } = await supabase
    .from("reservations")
    .select("reservation_id")
    .eq("book_id", bookId)
    .eq("status", "Waiting")
    .order("reservation_date", { ascending: true });

  if (error || !waiting) return;

  for (let i = 0; i < waiting.length; i++) {
    await supabase
      .from("reservations")
      .update({ queue_position: i + 1 })
      .eq("reservation_id", waiting[i].reservation_id);
  }
}

// Called when a held copy is no longer needed (e.g. a patron cancels a "Ready" reservation).
// If someone is waiting, the copy goes to the first person in line.
// If nobody is waiting, the copy goes back into available_copies.
export async function releaseCopy(supabase, bookId) {
  const { data: next } = await supabase
    .from("reservations")
    .select("reservation_id")
    .eq("book_id", bookId)
    .eq("status", "Waiting")
    .order("reservation_date", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (next) {
    await supabase
      .from("reservations")
      .update({ status: "Ready", queue_position: 0, notified_date: nowStamp() })
      .eq("reservation_id", next.reservation_id);
    await renumberQueue(supabase, bookId);
    return { ok: true, passedOn: true };
  }

  return await changeCopies(supabase, bookId, +1);
}

// Expires "Ready" reservations that have been held longer than HOLD_DAYS.
// Pass a bookId to check only that book, or leave it out to check every book.
export async function expireStaleHolds(supabase, bookId = null) {
  const cutoff = new Date(Date.now() - HOLD_DAYS * 24 * 60 * 60 * 1000).toISOString();

  let query = supabase
    .from("reservations")
    .select("reservation_id, book_id")
    .eq("status", "Ready")
    .lt("notified_date", cutoff);
  if (bookId) query = query.eq("book_id", bookId);

  const { data: stale, error } = await query;
  if (error || !stale?.length) return { expired: 0 };

  let expired = 0;
  for (const r of stale) {
    // Only act if it is still "Ready", so two page loads can't expire the same hold twice.
    const { data: updated } = await supabase
      .from("reservations")
      .update({ status: "Expired" })
      .eq("reservation_id", r.reservation_id)
      .eq("status", "Ready")
      .select("reservation_id");

    if (updated?.length) {
      await releaseCopy(supabase, r.book_id);
      expired++;
    }
  }
  return { expired };
}