import { supabaseServer } from "@/lib/supabaseServer";
import { buildReport } from "@/lib/reportData";
import { todayManila } from "@/lib/dates";
import PrintButton from "./PrintButton";

export const dynamic = "force-dynamic";

export default async function ReportsPage({ searchParams }) {
  const sp = await searchParams;
  const type = sp.type === "year" ? "year" : "month";
  const today = todayManila();
  const month = /^\d{4}-\d{2}$/.test(sp.month ?? "") ? sp.month : today.slice(0, 7);
  const year = /^\d{4}$/.test(sp.year ?? "") ? sp.year : today.slice(0, 4);

  let r;
  try {
    r = await buildReport(supabaseServer(), type, type === "year" ? year : month);
  } catch (e) {
    return <main className="p-6 text-sm font-semibold text-red-600">Could not build the report: {e.message}</main>;
  }

  const q = `type=${type}&${type === "year" ? `year=${year}` : `month=${month}`}`;
  const max = Math.max(1, ...r.breakdown.map((b) => b.value));

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-1 text-2xl font-bold">{type === "year" ? "Yearly" : "Monthly"} report: {r.label}</h1>
      <p className="mb-5 text-xs text-gray-500">Bolinao Municipal Library · generated {today}</p>

      <form className="no-print mb-5 flex flex-wrap items-end gap-3">
        <select name="type" defaultValue={type} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
          <option value="month">Monthly</option>
          <option value="year">Yearly</option>
        </select>
        <input name="month" type="month" defaultValue={month} className="rounded-lg border border-gray-300 px-3 py-2 text-sm" />
        <input name="year" type="number" min="2000" max="2100" defaultValue={year} className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-sm" />
        <button className="rounded-full bg-black px-5 py-2 text-sm font-semibold text-white">Show</button>
        <a href={`/admin/reports/export?${q}`} className="rounded-full border border-gray-300 px-5 py-2 text-sm font-semibold">
          Download Excel (CSV)
        </a>
        <PrintButton />
      </form>
      <p className="no-print mb-5 text-xs text-gray-500">Use Monthly with the month box, or Yearly with the year box.</p>

      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {Object.entries(r.summary).map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-gray-200 p-4">
            <p className="text-xs uppercase text-gray-500">{k}</p>
            <p className="mt-1 text-2xl font-bold">{v}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-2 text-lg font-bold">Most borrowed titles</h2>
      {r.top.length === 0 && <p className="mb-6 text-sm text-gray-500">No loans in this period.</p>}
      <ol className="mb-8 space-y-1 text-sm">
        {r.top.map((b, i) => (
          <li key={i} className="flex justify-between border-b border-gray-100 py-1">
            <span>{i + 1}. {b.title} <span className="text-gray-500">{b.author}</span></span>
            <span className="font-semibold">{b.count}×</span>
          </li>
        ))}
      </ol>

      <h2 className="mb-2 text-lg font-bold">{type === "year" ? "Loans by month" : "Loans by day of week"}</h2>
      <div className="space-y-1.5 text-sm">
        {r.breakdown.map((b) => (
          <div key={b.label} className="flex items-center gap-3">
            <span className="w-10 text-gray-500">{b.label}</span>
            <div className="h-3 flex-1 rounded-full bg-gray-100">
              <div className="h-3 rounded-full bg-black" style={{ width: `${(b.value / max) * 100}%` }} />
            </div>
            <span className="w-8 text-right">{b.value}</span>
          </div>
        ))}
      </div>
    </main>
  );
}