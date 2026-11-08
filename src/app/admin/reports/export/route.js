import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { buildReport } from "@/lib/reportData";
import { todayManila } from "@/lib/dates";

export const dynamic = "force-dynamic";

export async function GET(req) {
  if (!(await getSession())) return new Response("Not signed in", { status: 401 });

  const sp = new URL(req.url).searchParams;
  const type = sp.get("type") === "year" ? "year" : "month";
  const today = todayManila();
  const m = sp.get("month") ?? "";
  const y = sp.get("year") ?? "";
  const value = type === "year" ? (/^\d{4}$/.test(y) ? y : today.slice(0, 4)) : /^\d{4}-\d{2}$/.test(m) ? m : today.slice(0, 7);

  const r = await buildReport(supabaseServer(), type, value);
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

  const rows = [
    [`BookLinao ${type === "year" ? "yearly" : "monthly"} report`, r.label],
    [],
    ["Summary"],
    ...Object.entries(r.summary),
    [],
    ["Most borrowed titles"],
    ["Rank", "Title", "Author", "Times borrowed"],
    ...r.top.map((b, i) => [i + 1, b.title, b.author, b.count]),
    [],
    [type === "year" ? "Loans by month" : "Loans by day of week"],
    ...r.breakdown.map((b) => [b.label, b.value]),
    [],
    ["All loans in this period"],
    ["Borrowed", "Due", "Returned", "Title", "Author", "Accession"],
    ...r.detail.map((d) => [d.borrow_date, d.due_date, d.return_date ?? "", d.title, d.author, d.accession]),
  ];

  const csv = "\uFEFF" + rows.map((row) => row.map(esc).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="booklinao-${type}-${value}.csv"`,
    },
  });
}