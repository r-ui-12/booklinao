"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { isStaffManager } from "@/lib/roles";
import { validatePassword } from "@/lib/password";

const DENIED = { ok: false, message: "Only an Admin can manage staff accounts." };

async function requireManager() {
  const s = await getSession();
  return s && isStaffManager(s.role) ? s : null;
}

export async function createStaff(prev, formData) {
  if (!(await requireManager())) return DENIED;

  const name = String(formData.get("name") ?? "").trim();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = formData.get("role") === "Admin" ? "Admin" : "Staff";

  if (name.length < 2) return { ok: false, message: "Enter the staff member's full name." };
  if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
    return { ok: false, message: "Username: 3 to 30 letters, numbers, dot, dash or underscore." };
  }
  const bad = validatePassword(password);
  if (bad) return { ok: false, message: bad };

  const supabase = supabaseServer();
  const { data: exists } = await supabase.from("staff").select("staff_id").eq("username", username).maybeSingle();
  if (exists) return { ok: false, message: "That username is already taken." };

  const password_hash = await bcrypt.hash(password, 10);
  const { error } = await supabase.from("staff").insert({ name, username, password_hash, role });
  if (error) return { ok: false, message: error.message };

  revalidatePath("/admin/staff");
  return { ok: true, message: `Account created for ${name}. Share the temporary password with them privately.` };
}

export async function setStaffActive(staffId, active) {
  const s = await requireManager();
  if (!s) return DENIED;
  if (String(s.staffId) === String(staffId) && !active) {
    return { ok: false, message: "You can't deactivate your own account." };
  }
  const { error } = await supabaseServer().from("staff").update({ active }).eq("staff_id", staffId);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/admin/staff");
  return { ok: true, message: active ? "Account reactivated." : "Account deactivated." };
}

export async function resetStaffPassword(staffId, newPassword) {
  if (!(await requireManager())) return DENIED;
  const bad = validatePassword(newPassword);
  if (bad) return { ok: false, message: bad };
  const password_hash = await bcrypt.hash(newPassword, 10);
  const { error } = await supabaseServer().from("staff").update({ password_hash }).eq("staff_id", staffId);
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: "Password reset. Share the new password privately." };
}