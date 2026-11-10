"use server";

import bcrypt from "bcryptjs";
import { validatePassword } from "@/lib/password"; 
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabaseServer";
import { getPatronSession } from "@/lib/patronSession";

export async function changePassword(prevState, formData) {
  const session = await getPatronSession();
  if (!session) redirect("/signin");

  const current = (formData.get("current") ?? "").toString();
  const next = (formData.get("next") ?? "").toString();
  const confirm = (formData.get("confirm") ?? "").toString();

  const problem = validatePassword(next);
  if (problem) return { message: problem };
  if (next !== confirm) return { message: "The new passwords don't match." };
  if (next === current) return { message: "Your new password must be different from the current one." };

  const supabase = supabaseServer();
  const { data: p } = await supabase
    .from("patrons")
    .select("password_hash")
    .eq("patron_id", session.patronId)
    .maybeSingle();

  const ok = p?.password_hash && (await bcrypt.compare(current, p.password_hash));
  if (!ok) return { message: "The current password is incorrect." };

  const hash = await bcrypt.hash(next, 10);
  const { error } = await supabase
    .from("patrons")
    .update({ password_hash: hash, must_change_password: false })
    .eq("patron_id", session.patronId);

  if (error) return { message: `Could not save: ${error.message}` };
  redirect("/account");
}