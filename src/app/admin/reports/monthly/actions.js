"use server";

import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";

const NUMBER_KEYS = ["onsite", "offsite", "email", "phone", "platform", "csat_total", "csat_good", "csat_other", "posts", "engaged"];

export async function saveReport(month, prevState, formData) {
  if (!(await getSession())) return { ok: false, message: "Your session expired. Please sign in again." };
  if (!/^\d{4}-\d{2}$/.test(month)) return { ok: false, message: "Invalid month." };

  const data = {};
  for (const [k, v] of formData.entries()) {
    if (typeof v !== "string") continue;
    if (
      k.startsWith("inlib:") ||
      k.startsWith("other:") ||
      NUMBER_KEYS.includes(k) ||
      /^prog:[a-z]+:(total|male|female|nodisc|age[1-5])$/.test(k)
    ) {
      if (v.trim() === "") continue;
      const n = parseInt(v, 10);
      data[k] = Number.isInteger(n) && n >= 0 ? n : 0;
    } else if (/^prog:[a-z]+:done$/.test(k)) {
      if (v === "Yes" || v === "No") data[k] = v;
    } else if (/^prog:[a-z]+:notes$/.test(k) || k === "feedback") {
      if (v.trim()) data[k] = v.trim().slice(0, 2000);
    }
  }

  const { error } = await supabaseServer()
    .from("report_entries")
    .upsert({ month, data, updated_at: new Date().toISOString() });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: "Saved." };
}