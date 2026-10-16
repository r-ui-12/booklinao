"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabaseServer";
import { createPatronSession } from "@/lib/patronSession";

export async function patronLogin(prevState, formData) {
  const card = (formData.get("card") ?? "").toString().trim().toUpperCase();
  const password = (formData.get("password") ?? "").toString();

  if (!card || !password) {
    return { message: "Enter your library card number and password." };
  }

  const { data: p } = await supabaseServer()
    .from("patrons")
    .select("patron_id, full_name, digital_card_number, password_hash, must_change_password, status")
    .eq("digital_card_number", card)
    .maybeSingle();

  const ok = p?.password_hash && (await bcrypt.compare(password, p.password_hash));
  if (!ok) {
    return { message: "Incorrect card number or password. If you forgot your password, ask the librarian." };
  }
  if (p.status !== "Active") {
    return { message: "This library card is not active. Please see the librarian." };
  }

  await createPatronSession(p);
  redirect(p.must_change_password ? "/account/password" : "/account");
}