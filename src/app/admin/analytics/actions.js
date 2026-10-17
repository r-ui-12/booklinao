"use server";

import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";

const MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

function plain(f) {
  const l = f.loans ?? {};
  const lines = [`${l.total_loans ?? 0} loans recorded; ${l.active_loans ?? 0} out now, ${l.currently_overdue ?? 0} overdue.`];
  if (f.mostBorrowed[0]) lines.push(`Most borrowed: ${f.mostBorrowed.map((b) => `${b.title} (${b.times_borrowed})`).join(", ")}.`);
  if (f.mostWaitlisted[0]) lines.push(`Most waitlisted: ${f.mostWaitlisted.map((b) => `${b.title} (${b.waiting})`).join(", ")}.`);
  if (f.failedSearches[0]) lines.push(`Searched for but not found: ${f.failedSearches.map((u) => `"${u.query}"`).join(", ")}.`);
  return lines.join("\n");
}

export async function summarize() {
  const session = await getSession();
  if (!session) return { ok: false, message: "Please sign in again." };

  const s = supabaseServer();
  const [stats, coll, top, unmet, waiting] = await Promise.all([
    s.from("v_loan_stats").select("*").maybeSingle(),
    s.from("v_collection_stats").select("*").maybeSingle(),
    s.from("v_most_borrowed").select("title, times_borrowed").limit(5),
    s.from("v_unmet_searches").select("query, times").limit(8),
    s.from("reservations").select("book_id").eq("status", "Waiting"),
  ]);

  const counts = {};
  for (const r of waiting.data ?? []) counts[r.book_id] = (counts[r.book_id] ?? 0) + 1;
  const ids = Object.keys(counts);
  const { data: titles } = ids.length
    ? await s.from("books").select("book_id, title").in("book_id", ids)
    : { data: [] };

  const facts = {
    loans: stats.data,
    collection: coll.data,
    mostBorrowed: top.data ?? [],
    mostWaitlisted: (titles ?? [])
      .map((b) => ({ title: b.title, waiting: counts[b.book_id] }))
      .sort((a, b) => b.waiting - a.waiting)
      .slice(0, 5),
    failedSearches: unmet.data ?? [],
  };

  const key = process.env.GROQ_API_KEY;
  if (!key) return { ok: true, text: plain(facts), ai: false };

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.3,
        max_tokens: 1200,
        ...(MODEL.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
        messages: [
          {
            role: "system",
            content:
              "You write a brief briefing for the librarian of a small public library from the JSON data. Use at most 4 short plain-text bullet points, then at most 2 suggested actions (for example, buy more copies of titles with long waitlists, or consider titles patrons searched for and did not find). Use only the data given. Never invent numbers or titles.",
          },
          { role: "user", content: JSON.stringify(facts) },
        ],
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(`Groq ${res.status}`);
    const text = (await res.json()).choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("Empty reply");
    return { ok: true, text, ai: true };
  } catch (e) {
    console.error("Briefing fell back:", e?.message ?? e);
    return { ok: true, text: plain(facts), ai: false };
  }
}