import { supabaseServer } from "@/lib/supabaseServer";
import { sendMail } from "@/lib/mailer";
import { todayManila, addDays } from "@/lib/dates";
import { HOLD_DAYS, parseStamp } from "@/lib/reservations";

const LIBRARY = "Bolinao Municipal Library";
const manilaDate = (stamp) => new Date(parseStamp(stamp).getTime() + 8 * 3600 * 1000).toISOString().slice(0, 10);
const prettyDate = (d) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

function buildMail(type, name, title, keyDate) {
  const first = name.split(" ")[0] || "there";
  const date = prettyDate(keyDate);
  if (type === "DueSoon")
    return { subject: "BookLinao: your book is due soon", text: `Hi ${first},\n\n"${title}" is due on ${date}. Please return it to ${LIBRARY}.` };
  if (type === "Overdue")
    return { subject: "BookLinao: your book is overdue", text: `Hi ${first},\n\n"${title}" was due on ${date} and is now overdue. Please return it to ${LIBRARY} soon.` };
  return { subject: "BookLinao: your reserved book is ready", text: `Hi ${first},\n\nYour reserved book "${title}" is ready for pickup at ${LIBRARY} until ${date}. Please bring a valid ID.` };
}

export async function runReminders() {
  const supabase = supabaseServer();
  const today = todayManila();

  const [{ data: loans }, { data: holds }, { data: log }] = await Promise.all([
    supabase.from("loans").select("loan_id, book_id, patron_id, due_date").is("return_date", null).lte("due_date", addDays(today, 1)),
    supabase.from("reservations").select("reservation_id, book_id, patron_id, notified_date").eq("status", "Ready"),
    supabase.from("sms_log").select("loan_id, reservation_id, type, sent_date").in("type", ["DueSoon", "Overdue", "ReservationReady"]).neq("status", "Failed"),
  ]);

  const sentLog = log ?? [];
  const todo = [];

  for (const l of loans ?? []) {
    if (l.due_date < today) {
      const last = sentLog.filter((e) => e.loan_id === l.loan_id && e.type === "Overdue").map((e) => manilaDate(e.sent_date)).sort().pop();
      if (!last || last < today) todo.push({ type: "Overdue", ...l, key: l.due_date });
    } else if (!sentLog.some((e) => e.loan_id === l.loan_id && e.type === "DueSoon")) {
      todo.push({ type: "DueSoon", ...l, key: l.due_date });
    }
  }
  for (const h of holds ?? []) {
    if (sentLog.some((e) => e.reservation_id === h.reservation_id && e.type === "ReservationReady")) continue;
    const until = addDays(h.notified_date ? manilaDate(h.notified_date) : today, HOLD_DAYS);
    todo.push({ type: "ReservationReady", ...h, key: until });
  }

  const result = { found: todo.length, sent: 0, failed: 0, skipped: 0 };
  if (!todo.length) return result;

  const { data: patrons } = await supabase.from("patrons").select("patron_id, full_name, email, status").in("patron_id", [...new Set(todo.map((t) => t.patron_id))]);
  const { data: books } = await supabase.from("books").select("book_id, title").in("book_id", [...new Set(todo.map((t) => t.book_id))]);
  const P = Object.fromEntries((patrons ?? []).map((p) => [p.patron_id, p]));
  const B = Object.fromEntries((books ?? []).map((b) => [b.book_id, b.title]));

  for (const t of todo) {
    const p = P[t.patron_id];
    const email = (p?.email ?? "").trim();
    if (!p || p.status !== "Active" || !email.includes("@")) { result.skipped++; continue; }

    const mail = buildMail(t.type, p.full_name, B[t.book_id] ?? "your book", t.key);
    let status = "Sent";
    try {
      await sendMail(email, mail.subject, `${mail.text}\n\n- ${LIBRARY}`);
      result.sent++;
    } catch (e) {
      console.error("Reminder failed:", e?.message ?? e);
      status = "Failed";
      result.failed++;
    }
    await supabase.from("sms_log").insert({
      patron_id: t.patron_id,
      loan_id: t.loan_id ?? null,
      reservation_id: t.reservation_id ?? null,
      type: t.type,
      sent_date: new Date().toISOString().slice(0, 19),
      status,
      message: mail.text,
      recipient: email,
    });
  }
  return result;
}