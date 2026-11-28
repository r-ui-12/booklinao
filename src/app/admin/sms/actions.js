"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { runReminders } from "@/lib/reminders";

export async function sendRemindersNow() {
  if (!(await getSession())) return { ok: false, message: "Your session expired. Please sign in again." };
  try {
    const r = await runReminders();
    revalidatePath("/admin/sms");
    return { ok: true, message: `Sent ${r.sent}, failed ${r.failed}, skipped ${r.skipped} (no email or inactive card).` };
  } catch (e) {
    return { ok: false, message: e?.message ?? "Could not send reminders." };
  }
}