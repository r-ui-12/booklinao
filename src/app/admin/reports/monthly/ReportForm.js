"use client";

import { useActionState, useState } from "react";
import { saveReport } from "./actions";
import PrintButton from "../PrintButton";

const field = "rounded border border-gray-300 bg-white px-2 py-1 text-sm text-black";
const h2 = "mb-3 mt-8 text-lg font-bold border-b border-gray-200 pb-1";

function Copy({ text }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="no-print ml-2 text-xs underline"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(String(text));
          setDone(true);
          setTimeout(() => setDone(false), 1200);
        } catch {}
      }}
    >
      {done ? "Copied" : "Copy"}
    </button>
  );
}

function Detail({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-gray-100 py-1.5 text-sm">
      <span className="text-gray-600">{label}</span>
      <span className="font-medium">{value}<Copy text={value} /></span>
    </div>
  );
}

export default function ReportForm({ month, monthLabel, year, lib, sections, others, programs, auto, saved }) {
  const [state, formAction, pending] = useActionState(saveReport.bind(null, month), null);
  const [v, setV] = useState(saved);
  const n = (k) => parseInt(v[k], 10) || 0;
  const bind = (k) => ({ name: k, value: v[k] ?? "", onChange: (e) => setV((s) => ({ ...s, [k]: e.target.value })) });
  const online = n("email") + n("phone") + n("platform");
  const csatMismatch = v.csat_total !== undefined && n("csat_good") + n("csat_other") !== n("csat_total");

  return (
    <form action={formAction}>
      <h2 className={h2}>Official library details</h2>
      <Detail label="Calendar year" value={year} />
      <Detail label="Report coverage (month)" value={monthLabel} />
      <Detail label="Region" value={lib.region} />
      <Detail label="Province" value={lib.province} />
      <Detail label="Type of public library" value={lib.type} />
      <Detail label="Public library code" value={lib.code} />
      <Detail label="Official name" value={lib.name} />

      <h2 className={h2}>Library collection: utilization</h2>
      <p className="mb-2 text-xs text-gray-500">
        &quot;Checked out&quot; is counted automatically from the loans. Add in-library use (readers who used a book
        without borrowing it) in the second column. Write 0 if not used.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-xs uppercase text-gray-500">
              <th className="py-2 pr-3">Collection</th>
              <th className="py-2 pr-3">Checked out</th>
              <th className="py-2 pr-3">In-library use</th>
              <th className="py-2">Total to report</th>
            </tr>
          </thead>
          <tbody>
            {sections.map((s) => {
              const total = (auto.bySection[s] ?? 0) + n(`inlib:${s}`);
              return (
                <tr key={s} className="border-b border-gray-100">
                  <td className="py-2 pr-3">{s}</td>
                  <td className="py-2 pr-3">{auto.bySection[s] ?? 0}</td>
                  <td className="py-2 pr-3"><input type="number" min="0" className={field + " w-24"} {...bind(`inlib:${s}`)} /></td>
                  <td className="py-2 font-semibold">{total}<Copy text={total} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-gray-500">
        Total checkouts this month: {auto.total} · different patrons who borrowed: {auto.borrowers}
      </p>

      <h3 className="mb-2 mt-5 text-sm font-bold uppercase text-gray-500">Others</h3>
      {others.map((o) => (
        <div key={o} className="flex items-center justify-between border-b border-gray-100 py-1.5 text-sm">
          <span>{o}</span>
          <span><input type="number" min="0" className={field + " w-24"} {...bind(`other:${o}`)} /><Copy text={n(`other:${o}`)} /></span>
        </div>
      ))}

      <h2 className={h2}>Programs / services</h2>
      {programs.map(([key, label]) => (
        <div key={key} className="mb-4 rounded border border-gray-200 p-3 text-sm">
          <p className="mb-2 font-semibold">{label}: any activity this month?</p>
          <select className={field} {...bind(`prog:${key}:done`)}>
            <option value="">Choose…</option>
            <option>Yes</option>
            <option>No</option>
          </select>
          <Copy text={v[`prog:${key}:done`] ?? ""} />
          <textarea
            rows={2}
            placeholder="Notes: activities, number of participants, gender and age breakdown"
            className={field + " mt-2 w-full"}
            {...bind(`prog:${key}:notes`)}
          />
        </div>
      ))}

      <h2 className={h2}>Clientele, feedback and online engagement</h2>
      {[
        ["onsite", "Total number of on-site library clients (from the logbook)"],
        ["offsite", "Total number of off-site library clients"],
        ["email", "Inquiries answered via email"],
        ["phone", "Inquiries answered via phone, mobile call or text"],
        ["platform", "Inquiries answered via online platform (FB Messenger, Viber, etc.)"],
      ].map(([k, label]) => (
        <div key={k} className="flex items-center justify-between gap-3 border-b border-gray-100 py-1.5 text-sm">
          <span>{label}</span>
          <span className="shrink-0"><input type="number" min="0" className={field + " w-24"} {...bind(k)} /><Copy text={n(k)} /></span>
        </div>
      ))}
      <Detail label="Total number of online library clients served (email + phone + platform)" value={online} />

      <h3 className="mb-2 mt-5 text-sm font-bold uppercase text-gray-500">Customer satisfaction feedback</h3>
      {[
        ["csat_total", "Total number of respondents"],
        ["csat_good", "Rated the services good or better (excellent or very good)"],
        ["csat_other", "Rated the services neutral, fair or poor"],
      ].map(([k, label]) => (
        <div key={k} className="flex items-center justify-between gap-3 border-b border-gray-100 py-1.5 text-sm">
          <span>{label}</span>
          <span className="shrink-0"><input type="number" min="0" className={field + " w-24"} {...bind(k)} /><Copy text={n(k)} /></span>
        </div>
      ))}
      {csatMismatch && <p className="mt-1 text-xs font-semibold text-red-600">The two rating groups don&apos;t add up to the total respondents.</p>}

      {[
        ["posts", "Online posts about the library or its services this month (created or shared)"],
        ["engaged", "Users who engaged (reacted, commented, shared, 1-min viewed) with those posts"],
      ].map(([k, label]) => (
        <div key={k} className="flex items-center justify-between gap-3 border-b border-gray-100 py-1.5 text-sm">
          <span>{label}</span>
          <span className="shrink-0"><input type="number" min="0" className={field + " w-24"} {...bind(k)} /><Copy text={n(k)} /></span>
        </div>
      ))}

      <p className="mb-1 mt-4 text-sm font-semibold">Feedback, suggestions or comments for the Public Libraries Division (PLD)</p>
      <textarea rows={3} className={field + " w-full"} {...bind("feedback")} />
      <Copy text={v.feedback ?? ""} />

      <div className="no-print mt-6 flex flex-wrap items-center gap-3">
        <button disabled={pending} className="rounded-full bg-black px-6 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {pending ? "Saving…" : "Save this month"}
        </button>
        <PrintButton />
        {state && <span className={`text-sm font-semibold ${state.ok ? "text-green-600" : "text-red-600"}`}>{state.message}</span>}
      </div>
    </form>
  );
}