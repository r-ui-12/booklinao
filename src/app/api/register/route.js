import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import { supabaseServer } from "@/lib/supabaseServer";
import { sendMail } from "@/lib/mailer";
import { nextCardNumber } from "@/lib/cardNumber";
import { todayManila } from "@/lib/dates";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const fail = (message, status = 400) => NextResponse.json({ ok: false, message }, { status });
const stamp = (ms = 0) => new Date(Date.now() + ms).toISOString().slice(0, 19);

const hits = new Map();
function allowed(ip) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 3600000);
  if (list.length >= 5) {
    hits.set(ip, list);
    return false;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 2000) hits.clear();
  return true;
}

export async function POST(req) {
  let body = {};
  try {
    body = await req.json();
  } catch {}
  if (String(body.website ?? "")) return NextResponse.json({ ok: true }); // honeypot

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!allowed(ip)) return fail("Too many attempts. Please try again later.", 429);

  const get = (k, n) => String(body[k] ?? "").trim().slice(0, n);
  const full_name = get("full_name", 120);
  const email = get("email", 160).toLowerCase();
  const address = get("address", 250);
  const id_type = get("id_type", 60);
  const id_number = get("id_number", 60);
  let contact = get("contact_number", 20).replace(/[\s-]/g, "");
  if (contact.startsWith("+63")) contact = "0" + contact.slice(3);

  if (!full_name || !address || !id_type || !id_number) return fail("Please fill in every field.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email address.");
  if (!/^09\d{9}$/.test(contact)) return fail("Enter a Philippine mobile number like 09171234567.");
  if (body.consent !== true) return fail("Please agree to the privacy notice.");

  const supabase = supabaseServer();

  // Unconfirmed accounts nobody activated within a week are removed.
  const old = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  await supabase.from("patrons").delete().eq("status", "Unconfirmed").lt("registered_date", old);

  const [byEmail, byId] = await Promise.all([
    supabase.from("patrons").select("patron_id").eq("email", email).limit(1),
    supabase.from("patrons").select("patron_id").eq("id_type", id_type).eq("id_number", id_number).limit(1),
  ]);
  if (byEmail.data?.length || byId.data?.length) {
    return fail(
      "These details are already registered. Use \"Forgot your password?\" on the sign-in page, or ask the librarian.",
      409
    );
  }

  const password_hash = await bcrypt.hash(randomBytes(24).toString("hex"), 10);
  let card = null;
  let patronId = null;
  for (let i = 0; i < 3 && !card; i++) {
    const c = await nextCardNumber(supabase);
    const { data, error } = await supabase
      .from("patrons")
      .insert({
        full_name, address, contact_number: contact, email, id_type, id_number,
        digital_card_number: c, registered_date: todayManila(), status: "Unconfirmed",
        password_hash, must_change_password: false,
        id_verified_in_person: false, registered_online: true,
      })
      .select("patron_id");
    if (!error && data?.[0]) {
      card = c;
      patronId = data[0].patron_id;
    } else if (error?.code !== "23505") {
      return fail("Could not create your account. Please try again.", 500);
    }
  }
  if (!card) return fail("Could not create your account. Please try again.", 500);

  const token = randomBytes(32).toString("hex");
  const { data: reset } = await supabase
    .from("password_resets")
    .insert({
      patron_id: patronId,
      token_hash: createHash("sha256").update(token).digest("hex"),
      expires_at: stamp(72 * 3600000),
    })
    .select("id");

  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") || (host?.startsWith("localhost") ? "http" : "https");
  const link = `${process.env.SITE_URL || `${proto}://${host}`}/reset-password?token=${token}`;

  try {
    await sendMail(
      email,
      "Confirm your BookLinao library card",
      `Hi ${full_name.split(" ")[0]},\n\nYour card number is ${card}.\n\nSet your password to activate your account (link valid for 3 days):\n${link}\n\nUntil you show your original valid ID at the library, you can reserve one book. The librarian checks your ID the first time you pick up a book, and after that you can borrow normally.\n\n- Bolinao Municipal Library`
    );
  } catch (e) {
    console.error("Registration email failed:", e?.message ?? e);
    if (process.env.NODE_ENV !== "production") console.log("DEV confirm link:", link);
    else {
      await supabase.from("patrons").delete().eq("patron_id", patronId);
      if (reset?.[0]) await supabase.from("password_resets").delete().eq("id", reset[0].id);
      return fail("We couldn't send the confirmation email. Check the address and try again.", 502);
    }
  }

  return NextResponse.json({ ok: true });
}

export function validatePassword(password) {
  if (password.length < 8) return "Password must be at least 8 characters long.";
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter.";
  if (!/[0-9]/.test(password)) return "Password must contain at least one number.";
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return "Password must contain at least one special character.";
  return null; // Valid
}