"use server";

import bcrypt from "bcryptjs";
import { createHash } from "crypto";
import { supabaseServer } from "@/lib/supabaseServer";
import { validatePassword } from "@/lib/password";

export async function resetPassword(token, prevState, formData) {
  const next = (formData.get("next") ?? "").toString();
  const confirm = (formData.get("confirm") ?? "").toString();

  const problem = validatePassword(next);
  if (problem) return { ok: false, message: problem };
  if (next !== confirm) return { ok: false, message: "The passwords don't match." };

  const supabase = supabaseServer();
  const hash = createHash("sha256").update(String(token ?? "")).digest("hex");
  const now = new Date().toISOString().slice(0, 19);

  const { data: row } = await supabase
    .from("password_resets")
    .select("id, patron_id")
    .eq("token_hash", hash)
    .eq("used", false)
    .gt("expires_at", now)
    .maybeSingle();

  if (!row) return { ok: false, message: "This link is invalid or has expired. Please request a new one." };

  const password_hash = await bcrypt.hash(next, 10);
  const { error } = await supabase
    .from("patrons")
    .update({ password_hash, must_change_password: false })
    .eq("patron_id", row.patron_id);
  if (error) return { ok: false, message: `Could not save: ${error.message}` };

  await supabase.from("patrons").update({ status: "Active" }).eq("patron_id", row.patron_id).eq("status", "Unconfirmed");
  await supabase.from("password_resets").update({ used: true }).eq("patron_id", row.patron_id).eq("used", false);
  return { ok: true, message: "Your password was updated." };
}