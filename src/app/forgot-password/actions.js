"use server";

import { createHash, randomBytes } from "crypto";
import { headers } from "next/headers";
import { supabaseServer } from "@/lib/supabaseServer";
import { sendMail } from "@/lib/mailer";

const GENERIC =
  "If those details match a library account, we've emailed a reset link. It works for 30 minutes. If nothing arrives, ask the librarian to reset your password.";

export async function requestReset(prevState, formData) {
  const card = (formData.get("card") ?? "").toString().trim().toUpperCase();
  const email = (formData.get("email") ?? "").toString().trim().toLowerCase();
  if (!card || !email) {
    return { ok: false, message: "Enter your library card number and the email on your account." };
  }

  const supabase = supabaseServer();
  const { data: p } = await supabase
    .from("patrons")
    .select("patron_id, full_name, email, status")
    .eq("digital_card_number", card)
    .maybeSingle();

  if (p && (p.status === "Active" || p.status === "Unconfirmed") && p.email && p.email.trim().toLowerCase() === email) {
    const since = new Date(Date.now() - 3600000).toISOString().slice(0, 19);
    const { count } = await supabase
      .from("password_resets")
      .select("id", { count: "exact", head: true })
      .eq("patron_id", p.patron_id)
      .gt("created_at", since);

    if ((count ?? 0) < 3) {
      const token = randomBytes(32).toString("hex");
      const hash = createHash("sha256").update(token).digest("hex");
      const expires = new Date(Date.now() + 30 * 60000).toISOString().slice(0, 19);

      const { error } = await supabase
        .from("password_resets")
        .insert({ patron_id: p.patron_id, token_hash: hash, expires_at: expires });

      if (!error) {
        const h = await headers();
        const host = h.get("x-forwarded-host") || h.get("host");
        const proto = h.get("x-forwarded-proto") || (host?.startsWith("localhost") ? "http" : "https");
        const link = `${process.env.SITE_URL || `${proto}://${host}`}/reset-password?token=${token}`;
        const first = (p.full_name ?? "").split(" ")[0] || "there";

        try {
          await sendMail(
            p.email,
            "Reset your BookLinao password",
            `Hi ${first},\n\nUse this link to choose a new password. It works for 30 minutes:\n${link}\n\nIf you didn't ask for this, you can ignore this email.\n\n- Bolinao Municipal Library`
          );
        } catch (e) {
          console.error("Reset email failed:", e?.message ?? e);
          if (process.env.NODE_ENV !== "production") console.log("DEV reset link:", link);
        }
      }
    }
  }

  return { ok: true, message: GENERIC };
}