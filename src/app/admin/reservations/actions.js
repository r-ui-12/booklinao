"use server";

import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { releaseCopy, renumberQueue } from "@/lib/reservations";

export async function cancelReservation(reservationId, prevState, formData) {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "Your session expired. Please sign in again." };
  }

  const supabase = supabaseServer();

  const { data: r } = await supabase
    .from("reservations")
    .select("reservation_id, book_id, status")
    .eq("reservation_id", reservationId)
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

  revalidatePath("/admin/reservations");
  return { ok: true, message: "Cancelled." };
}