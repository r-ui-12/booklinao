"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabaseServer";
import { createSession, destroySession } from "@/lib/session";

export async function login(prevState, formData) {
  const username = (formData.get("username") ?? "").toString().trim();
  const password = (formData.get("password") ?? "").toString();

  if (!username || !password) {
    return { message: "Enter your username and password." };
  }

  const { data: staff } = await supabaseServer()
    .from("staff")
      .select("staff_id, name, username, password_hash, role, active")
    .eq("username", username)
    .maybeSingle();

  const ok = staff && (await bcrypt.compare(password, staff.password_hash));
  if (!ok) {
    return { message: "Incorrect username or password." };
  }
  
  if (staff.active === false) {
    return { message: "This account has been deactivated. Please contact the Admin." };
  }

  await createSession(staff);
  redirect("/admin/books");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}