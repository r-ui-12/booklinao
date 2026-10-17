import { supabaseServer } from "@/lib/supabaseServer";
import SummaryButton from "./SummaryButton";

export const dynamic = "force-dynamic";

const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = Array.from({ length: 15 }, (_, i) => i + 6);
const hourLabel = (h) => `${h % 12 === 0 ? 12 : h % 12}${h >= 12 ? "p" : "a"}`;

function Card({ label, value, sub, tone }) {
  return (
    <div className="rounded-2xl border border-gray-200 p-4">
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${tone ?? ""}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-gray-500">{sub}</p>}
    </div>
  );
}

function BarChart({ data, height = 140 }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex items-end gap-1.5" style={{ height }}>
      {data.map((d) => (
        <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end">
          <span className="mb-1 text-[10px] text-gray-500">{d.value > 0 ? d.value : ""}</span>
          <div
            className="w-full rounded-t-lg bg-black"
            style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value > 0 ? 4 : 0 }}
          />
          <span className="mt-1 text-[10px] text-gray-500">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export default async function AnalyticsPage() {
  const supabase = supabaseServer();

  const [stats, collection, top, hours, days, members, waiting, ready, unmet] = await Promise.all([
    supabase.from("v_loan_stats").select("*").maybeSingle(),
    supabase.from("v_collection_stats").select("*").maybeSingle(),
    supabase.from("v_most_borrowed").select("*"),
    supabase.from("v_peak_hours").select("*"),
    supabase.from("v_busy_days").select("*"),
    supabase.from("patrons").select("patron_id", { count: "exact", head: true }).eq("status", "Active"),
    supabase.from("reservations").select("reservation_id", { count: "exact", head: true }).eq("status", "Waiting"),
    supabase.from("reservations").select("reservation_id", { count: "exact", head: true }).eq("status", "Ready"),
    supabase.from("v_unmet_searches").select("*"),
  ]);

  const firstError = [stats, collection, top, hours, days, unmet].find((r) => r.error)?.error;
  if (firstError) {
    return (
      <main className="mx-auto max-w-5xl p-6">
        <h1 className="mb-3 text-2xl font-bold">Analytics</h1>
        <p className="text-sm font-semibold text-red-600">Could not load the reports: {firstError.message}</p>
        <p className="mt-2 text-sm text-gray-600">
          If it says a view or table does not exist, run the SQL from the previous steps in the Supabase SQL Editor.
        </p>
      </main>
    );
  }

  const s = stats.data ?? {};
  const total = Number(s.total_loans ?? 0);
  const late = Number(s.returned_late ?? 0) + Number(s.currently_overdue ?? 0);
  const overdueRate = total > 0 ? Math.round((late / total) * 100) : 0;

  const c = collection.data ?? {};
  const hourMap = Object.fromEntries((hours.data ?? []).map((h) => [h.hour, Number(h.loans)]));
  const dayMap = Object.fromEntries((days.data ?? []).map((d) => [d.dow, Number(d.loans)]));
  const timedLoans = Object.values(hourMap).reduce((a, b) => a + b, 0);
  const topMax = Math.max(1, ...(top.data ?? []).map((b) => Number(b.times_borrowed)));

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-1 text-2xl font-bold">Analytics</h1>
      <p className="mb-6 text-xs text-gray-500">Live numbers from the library&apos;s records, covering all time.</p>

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card label="Titles" value={Number(c.titles ?? 0)} sub={`${Number(c.copies_available ?? 0)} of ${Number(c.copies_total ?? 0)} copies on the shelf`} />
        <Card label="Active members" value={members.count ?? 0} />
        <Card label="Books out now" value={Number(s.active_loans ?? 0)} sub={`${waiting.count ?? 0} waiting · ${ready.count ?? 0} held for pickup`} />
        <Card
          label="Overdue rate"
          value={`${overdueRate}%`}
          tone={overdueRate >= 20 ? "text-red-600" : ""}
          sub={`${Number(s.currently_overdue ?? 0)} overdue now · ${Number(s.returned_late ?? 0)} returned late · ${total} loans total`}
        />
      </div>

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-bold">Most borrowed titles</h2>
        {top.data?.length === 0 && <p className="text-sm text-gray-500">No loans recorded yet.</p>}
        <div className="space-y-2">
          {top.data?.map((b, i) => (
            <div key={b.book_id} className="flex items-center gap-3 text-sm">
              <span className="w-5 text-right font-semibold text-gray-400">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3">
                  <span className="truncate font-medium">{b.title}</span>
                  <span className="shrink-0 text-gray-500">{Number(b.times_borrowed)}×</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-gray-100">
                  <div className="h-2 rounded-full bg-black" style={{ width: `${(Number(b.times_borrowed) / topMax) * 100}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-1 text-lg font-bold">Peak hours</h2>
          <p className="mb-3 text-xs text-gray-500">
            When books are checked out ({timedLoans} loan{timedLoans === 1 ? "" : "s"} with a recorded time).
          </p>
          <BarChart data={HOURS.map((h) => ({ label: hourLabel(h), value: hourMap[h] ?? 0 }))} />
        </section>

        <section>
          <h2 className="mb-1 text-lg font-bold">Busiest days</h2>
          <p className="mb-3 text-xs text-gray-500">Checkouts by day of the week.</p>
          <BarChart data={DAY_ORDER.map((d) => ({ label: DAY_NAMES[d], value: dayMap[d] ?? 0 }))} />
        </section>
      </div>

      <section className="mt-8">
        <h2 className="mb-1 text-lg font-bold">Unmet demand</h2>
        <p className="mb-3 text-xs text-gray-500">Searches that found nothing (anonymous). Ideas for new acquisitions.</p>
        {(unmet.data ?? []).length === 0 && <p className="text-sm text-gray-500">No failed searches yet.</p>}
        <ul className="space-y-1 text-sm">
          {(unmet.data ?? []).map((u) => (
            <li key={u.query} className="flex justify-between border-b border-gray-100 py-1">
              <span>{u.query}</span>
              <span className="text-gray-500">{u.times}×</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="mb-1 text-lg font-bold">AI briefing</h2>
        <p className="mb-3 text-xs text-gray-500">A short summary written from the numbers above. No patron data is sent.</p>
        <SummaryButton />
      </section>

      <p className="mt-8 text-xs text-gray-500">
        Overdue rate = loans returned after their due date, plus loans overdue right now, divided by all loans.
        Peak hours only include checkouts made after the time-recording update.
      </p>
    </main>
  );
}