import { supabaseServer } from "@/lib/supabaseServer";
import { todayManila } from "@/lib/dates";
import { autoUtilization } from "@/lib/pldReport";
import { LIBRARY, OTHERS, PROGRAMS, SECTORS } from "@/lib/reportConfig";
import { SECTIONS } from "@/lib/sections";
import ReportForm from "./ReportForm";

export const dynamic = "force-dynamic";

export default async function MonthlyReportPage({ searchParams }) {
  const sp = await searchParams;
  const month = /^\d{4}-\d{2}$/.test(sp.month ?? "") ? sp.month : todayManila().slice(0, 7);
  const supabase = supabaseServer();

  let auto;
  let saved = {};
  try {
    auto = await autoUtilization(supabase, month);
    const { data, error } = await supabase.from("report_entries").select("data").eq("month", month).maybeSingle();
    if (error) throw error;
    saved = data?.data ?? {};
  } catch (e) {
    return (
      <main className="p-6 text-sm font-semibold text-red-600">
        Could not build the report: {e.message}. Did you run the report_entries SQL and the section SQL?
      </main>
    );
  }

  const monthLabel = new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long", year: "numeric", timeZone: "UTC",
  });

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-1 text-2xl font-bold">Monthly report for the Public Libraries Division</h1>
      <p className="mb-4 text-xs text-gray-500">
        Same order as the official form. Fill the blank boxes once, save, then use Copy beside each field when
        filling in the official website.
      </p>
      <form className="no-print mb-2 flex items-end gap-3">
        <input name="month" type="month" defaultValue={month} className="rounded-lg border border-gray-300 px-3 py-2 text-sm" />
        <button className="rounded-full border border-gray-300 px-5 py-2 text-sm font-semibold">Show month</button>
      </form>
      <ReportForm
        key={month}
        month={month}
        monthLabel={monthLabel}
        year={month.slice(0, 4)}
        lib={LIBRARY}
        sections={SECTIONS}
        others={OTHERS}
        programs={PROGRAMS}
        sectors={SECTORS}
        auto={auto}
        saved={saved}
      />
    </main>
  );
}