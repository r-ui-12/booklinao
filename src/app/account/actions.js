"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabaseServer";
import { getPatronSession, destroyPatronSession } from "@/lib/patronSession";
import { releaseCopy, renumberQueue } from "@/lib/reservations";

export async function patronLogout() {
  await destroyPatronSession();
  redirect("/");
}

export async function cancelMyReservation(reservationId) {
  const session = await getPatronSession();
  if (!session) return { ok: false, message: "Please sign in again." };

  const supabase = supabaseServer();

  const { data: r } = await supabase
    .from("reservations")
    .select("reservation_id, book_id, status")
    .eq("reservation_id", reservationId)
    .eq("patron_id", session.patronId)
    .maybeSingle();

  if (!r || !["Waiting", "Ready"].includes(r.status)) {
    return { ok: false, message: "This reservation is no longer active." };
  }

  const { data: updated } = await supabase
    .from("reservations")
    .update({ status: "Cancelled" })
    .eq("reservation_id", reservationId)
    .eq("status", r.status)
    .select("reservation_id");

  if (!updated?.length) {
    return { ok: false, message: "This reservation just changed. Please refresh." };
  }

  if (r.status === "Ready") await releaseCopy(supabase, r.book_id);
  else await renumberQueue(supabase, r.book_id);

  revalidatePath("/account");
  revalidatePath(`/books/${r.book_id}`);
  revalidatePath("/admin/reservations");
  return { ok: true, message: "Cancelled." };
}