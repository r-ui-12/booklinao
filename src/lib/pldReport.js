import { SECTIONS } from "./sections";

export function monthBounds(month) {
  const [y, m] = month.split("-").map(Number);
  return { start: `${month}-01`, next: new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10) };
}

export async function autoUtilization(supabase, month) {
  const { start, next } = monthBounds(month);

  const loans = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("loans")
      .select("book_id, patron_id")
      .gte("borrow_date", start)
      .lt("borrow_date", next)
      .range(from, from + 999);
    if (error) throw error;
    loans.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }

const returned = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("loans")
      .select("patron_id")
      .gte("return_date", start)
      .lt("return_date", next)
      .range(from, from + 999);
    if (error) throw error;
    returned.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  const active = new Set([...loans.map((l) => l.patron_id), ...returned.map((l) => l.patron_id)]);
    // visit log (table from the library_visits SQL; ignored if it doesn't exist yet)
  const visitRows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("library_visits")
      .select("patron_id")
      .gte("visit_date", start)
      .lt("visit_date", next)
      .range(from, from + 999);
    if (error) break;
    visitRows.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }

  const ids = [...new Set(loans.map((l) => l.book_id))];
  const sectionOf = {};
  for (let i = 0; i < ids.length; i += 100) {
    const { data } = await supabase.from("books").select("book_id, section").in("book_id", ids.slice(i, i + 100));
    for (const b of data ?? []) sectionOf[b.book_id] = b.section;
  }

  const bySection = Object.fromEntries(SECTIONS.map((s) => [s, 0]));
  for (const l of loans) {
    const s = sectionOf[l.book_id] ?? "General circulation";
    bySection[s] = (bySection[s] ?? 0) + 1;
  }
    return {
    bySection,
    total: loans.length,
    borrowers: new Set(loans.map((l) => l.patron_id)).size,
    activePatrons: active.size,
    visits: visitRows.length,
    visitors: new Set(visitRows.map((v) => v.patron_id)).size,
  };
}