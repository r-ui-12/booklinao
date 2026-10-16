"use server";

import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { todayManila } from "@/lib/dates";

// No look-alike characters (0/O, 1/l/I) so the librarian can read it out loud.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
function makeTempPassword() {
  let s = "";
  for (let i = 0; i < 8; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

async function nextCardNumber(supabase) {
  const year = todayManila().slice(0, 4);
  const prefix = `BML-${year}-`;
  const { data } = await supabase
    .from("patrons")
    .select("digital_card_number")
    .like("digital_card_number", `${prefix}%`)
    .order("digital_card_number", { ascending: false })
    .limit(1);
  const last = data?.[0]?.digital_card_number;
  const n = last ? parseInt(last.slice(prefix.length), 10) + 1 : 1;
  return `${prefix}${String(n).padStart(4, "0")}`;
}

export async function registerPatron(prevState, formData) {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "Your session expired. Please sign in again." };
  }

  const get = (k) => (formData.get(k) ?? "").toString().trim();

  const full_name = get("full_name");
  const address = get("address");
  const id_type = get("id_type");
  const id_number = get("id_number");
  const email = get("email");
  let contact = get("contact_number").replace(/[\s-]/g, "");

  if (!full_name || !address || !id_type || !id_number || !contact || !email) {
     return { ok: false, message: "Name, address, email, mobile number, ID type, and ID number are required." };
   }
   if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
     return { ok: false, message: "Enter a valid email address (reminders are sent there)." };
   }

  if (contact.startsWith("+63")) contact = "0" + contact.slice(3);
  if (!/^09\d{9}$/.test(contact)) {
    return { ok: false, message: "Contact number must be a Philippine mobile number like 09171234567 (needed for SMS reminders)." };
  }

  const supabase = supabaseServer();

  const { data: dup } = await supabase
    .from("patrons")
    .select("full_name, digital_card_number")
    .eq("id_type", id_type)
    .eq("id_number", id_number)
    .maybeSingle();
  if (dup) {
    return { ok: false, message: `This ID is already registered to ${dup.full_name} (card ${dup.digital_card_number}).` };
  }

  const tempPassword = makeTempPassword();
  const password_hash = await bcrypt.hash(tempPassword, 10);

  for (let attempt = 0; attempt < 3; attempt++) {
    const card = await nextCardNumber(supabase);
    const { error } = await supabase.from("patrons").insert({
      full_name,
      address,
      contact_number: contact,
      email: email || null,
      id_type,
      id_number,
      digital_card_number: card,
      registered_date: todayManila(),
      status: "Active",
      password_hash,
      must_change_password: true,
    });

    if (!error) {
      revalidatePath("/admin/patrons");
      return { ok: true, message: `Library card created for ${full_name}.`, card, tempPassword };
    }
    if (error.code !== "23505") {
      return { ok: false, message: `Could not save: ${error.message}` };
    }
  }
  return { ok: false, message: "Could not generate a unique card number. Please try again." };
}

export async function resetPatronPassword(patronId, prevState, formData) {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "Your session expired. Please sign in again." };
  }

  const tempPassword = makeTempPassword();
  const password_hash = await bcrypt.hash(tempPassword, 10);

  const { data: updated, error } = await supabaseServer()
    .from("patrons")
    .update({ password_hash, must_change_password: true })
    .eq("patron_id", patronId)
    .select("patron_id");

  if (error || !updated?.length) {
    return { ok: false, message: `Could not reset${error ? `: ${error.message}` : "."}` };
  }

  revalidatePath("/admin/patrons");
  return { ok: true, tempPassword };
}