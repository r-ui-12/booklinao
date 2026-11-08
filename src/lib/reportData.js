import { todayManila } from "./dates";

async function fetchAll(build) {
  const rows = [];
  for (let from = 0; from < 10000; from += 1000) {
    const { data, error } = await build().range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if ((data?.length ?? 0) < 1000) break;
  }
  return rows;
}

export function periodRange(type, value) {
  if (type === "year") {
    const y = parseInt(value, 10);
    return { start: `${y}-01-01`, end: `${y + 1}-01-01`, label: String(y) };
  }
  const [y, m] = value.split("-").map(Number);
  const ny = m === 12 ? y + 1 : y;
  const nm = m === 12 ? 1 : m + 1;
  const pad = (n) => String(n).padStart(2, "0");
  const label = new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  return { start: `${y}-${pad(m)}-01`, end: `${ny}-${pad(nm)}-01`, label };
}

export async function buildReport(supabase, type, value) {
  const { start, end, label } = periodRange(type, value);
  const today = todayManila();

  const loans = await fetchAll(() =>
    supabase
      .from("loans")
      .select("book_id, patron_id, borrow_date, due_date, return_date")
      .gte("borrow_date", start)
      .lt("borrow_date", end)
      .order("borrow_date")
  );

  const { count: newPatrons } = await supabase
    .from("patrons")
    .select("patron_id", { count: "exact", head: true })
    .gte("registered_date", start)
    .lt("registered_date", end);

  const ids = [...new Set(loans.map((l) => l.book_id))];
  const books = {};
  for (let i = 0; i < ids.length; i += 100) {
    const { data } = await supabase
      .from("books")
      .select("book_id, title, author, accession_number")
      .in("book_id", ids.slice(i, i + 100));
    for (const b of data ?? []) books[b.book_id] = b;
  }

  const returned = loans.filter((l) => l.return_date);
  const counts = {};
  for (const l of loans) counts[l.book_id] = (counts[l.book_id] ?? 0) + 1;

  const top = Object.entries(counts)
    .map(([id, count]) => ({ title: books[id]?.title ?? "Unknown", author: books[id]?.author ?? "", count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  let breakdown;
  if (type === "year") {
    const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    breakdown = names.map((label, i) => ({
      label,
      value: loans.filter((l) => Number(l.borrow_date.slice(5, 7)) === i + 1).length,
    }));
  } else {
    const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    breakdown = [1, 2, 3, 4, 5, 6, 0].map((d) => ({
      label: names[d],
      value: loans.filter((l) => new Date(l.borrow_date + "T00:00:00Z").getUTCDay() === d).length,
    }));
  }

  return {
    type,
    label,
    summary: {
      "Total loans": loans.length,
      "Returned": returned.length,
      "Still out": loans.length - returned.length,
      "Returned late": returned.filter((l) => l.return_date > l.due_date).length,
      "Overdue now": loans.filter((l) => !l.return_date && l.due_date < today).length,
      "Unique borrowers": new Set(loans.map((l) => l.patron_id)).size,
      "New patrons": newPatrons ?? 0,
    },
    top,
    breakdown,
    detail: loans.map((l) => ({
      borrow_date: l.borrow_date,
      due_date: l.due_date,
      return_date: l.return_date,
      title: books[l.book_id]?.title ?? "",
      author: books[l.book_id]?.author ?? "",
      accession: books[l.book_id]?.accession_number ?? "",
    })),
  };
}