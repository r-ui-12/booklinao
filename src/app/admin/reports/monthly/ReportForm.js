"use client";

import { useActionState, useState } from "react";
import { saveReport } from "./actions";
import PrintButton from "../PrintButton";

const field = "rounded border border-gray-300 bg-white px-2 py-1 text-sm text-black";
const h2 = "mb-3 mt-8 text-lg font-bold border-b border-gray-200 pb-1";
const SEX = [["male", "Male"], ["female", "Female"], ["nodisc", "Prefer not to say"]];
const AGE = [
  ["age1", "Children (0–12)"],
  ["age2", "Adolescents (13–21)"],
  ["age3", "Young adults (22–35)"],
  ["age4", "Adults (36–59)"],
  ["age5", "Seniors (60 and above)"],
];

async function copyText(value) {
  const text = String(value);
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return "Copied";
    }
  } catch {}
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok ? "Copied" : "Select it and press Ctrl+C";
  } catch {
    return "Copy failed";
  }
}

function Copy({ text, label = "Copy" }) {
  const [shown, setShown] = useState(label);
  return (
    <button
      type="button"
      className="no-print ml-2 text-xs underline"
      onClick={async () => {
        setShown(await copyText(text));
        setTimeout(() => setShown(label), 1800);
      }}
    >
      {shown}
    </button>
  );
}

function Detail({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-gray-100 py-1.5 text-sm">
      <span className="text-gray-600">{label}</span>
      <span className="text-right font-medium">{value}<Copy text={value} /></span>
    </div>
  );
}

export default function ReportForm({ month, monthLabel, year, lib, sections, others, programs, sectors, auto, saved }) {
  const [state, formAction, pending] = useActionState(saveReport.bind(null, month), null);
  const [v, setV] = useState(saved);
  const n = (k) => parseInt(v[k], 10) || 0;
  const bind = (k) => ({ name: k, value: v[k] ?? "", onChange: (e) => setV((s) => ({ ...s, [k]: e.target.value })) });
  const online = n("email") + n("phone") + n("platform");
  const csatMismatch = v.csat_total !== undefined && n("csat_good") + n("csat_other") !== n("csat_total");

  function fullText() {
    const L = [];
    const add = (label, val) => L.push(`${label}: ${val}`);
    L.push(`MONTHLY REPORT: ${monthLabel}`, "");
    add("Calendar year", year);
    add("Report coverage", monthLabel);
    add("Region", lib.region);
    add("Province", lib.province);
    add("Type of public library", lib.type);
    add("Public library code", lib.code);
    add("Official name", lib.name);

    L.push("", "LIBRARY COLLECTION (uses)");
    sections.forEach((s) => add(s, (auto.bySection[s] ?? 0) + n(`inlib:${s}`)));
    L.push("", "OTHERS");
    others.forEach((o) => add(o, n(`other:${o}`)));

    L.push("", "PROGRAMS / SERVICES");
    [...programs, ...sectors].forEach(([k, label]) => {
      const done = v[`prog:${k}:done`];
      if (!done && !n(`prog:${k}:total`)) return;
      L.push(`${label}: ${done || "-"}`);
      if (v[`prog:${k}:notes`]) L.push(`  Activities: ${v[`prog:${k}:notes`]}`);
      L.push(`  Total served: ${n(`prog:${k}:total`)}`);
      L.push(`  Gender: ${SEX.map(([f, l]) => `${l} ${n(`prog:${k}:${f}`)}`).join(", ")}`);
      L.push(`  Age: ${AGE.map(([f, l]) => `${l} ${n(`prog:${k}:${f}`)}`).join(", ")}`);
    });

    L.push("", "CLIENTELE AND FEEDBACK");
    add("On-site clients", n("onsite"));
    add("Off-site clients", n("offsite"));
    add("Inquiries via email", n("email"));
    add("Inquiries via phone/call/text", n("phone"));
    add("Inquiries via online platform", n("platform"));
    add("Total online clients served", online);
    add("Respondents (total)", n("csat_total"));
    add("Rated good or better", n("csat_good"));
    add("Rated neutral, fair or poor", n("csat_other"));
    add("Online posts", n("posts"));
    add("Users who engaged with posts", n("engaged"));
    if (v.feedback) add("Feedback for PLD", v.feedback);
    return L.join("\n");
  }

  const cell = (k, label) => (
    <div key={k} className="flex items-center justify-between gap-2">
      <span className="text-gray-600">{label}</span>
      <span className="shrink-0">
        <input type="number" min="0" className={field + " w-20"} {...bind(k)} />
        <Copy text={n(k)} />
      </span>
    </div>
  );

  const program = ([key, label]) => {
    const p = (f) => `prog:${key}:${f}`;
    const total = n(p("total"));
    const sexSum = SEX.reduce((a, [f]) => a + n(p(f)), 0);
    const ageSum = AGE.reduce((a, [f]) => a + n(p(f)), 0);
    const mismatch = total > 0 && (sexSum !== total || ageSum !== total);
    return (
      <div key={key} className="mb-4 rounded border border-gray-200 p-3 text-sm">
        <p className="mb-2 font-semibold">{label}: any activity this month?</p>
        <div className="mb-2">
          <select className={field} {...bind(p("done"))}>
            <option value="">Choose…</option>
            <option>Yes</option>
            <option>No</option>
          </select>
          <Copy text={v[p("done")] ?? ""} />
        </div>
        <textarea
          rows={2}
          placeholder="Title and short description of each activity"
          className={field + " mb-3 w-full"}
          {...bind(p("notes"))}
        />
        <div className="grid gap-x-6 gap-y-1 md:grid-cols-2">{cell(p("total"), "Total clients served")}</div>
        <p className="mb-1 mt-3 text-xs font-bold uppercase text-gray-500">By gender</p>
        <div className="grid gap-x-6 gap-y-1 md:grid-cols-2">{SEX.map(([f, l]) => cell(p(f), l))}</div>
        <p className="mb-1 mt-3 text-xs font-bold uppercase text-gray-500">By age</p>
        <div className="grid gap-x-6 gap-y-1 md:grid-cols-2">{AGE.map(([f, l]) => cell(p(f), l))}</div>
        {mismatch && (
          <p className="mt-2 text-xs font-semibold text-red-600">
            Gender counts ({sexSum}) and age counts ({ageSum}) should each add up to the total ({total}).
          </p>
        )}
      </div>
    );
  };

  return (
    <form action={formAction}>
      <div className="no-print mb-2 flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded bg-gray-100 px-2 py-1">Copy buttons copy plain text. Or</span>
        <Copy text={fullText()} label="Copy full report as text" />
      </div>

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
        Total checkouts this month: {auto.total} · different patrons who borrowed: {auto.borrowers}. A book in two
        sections counts once in each.
      </p>

      <h3 className="mb-2 mt-5 text-sm font-bold uppercase text-gray-500">Others</h3>
      {others.map((o) => (
        <div key={o} className="flex items-center justify-between border-b border-gray-100 py-1.5 text-sm">
          <span>{o}</span>
          <span><input type="number" min="0" className={field + " w-24"} {...bind(`other:${o}`)} /><Copy text={n(`other:${o}`)} /></span>
        </div>
      ))}

      <h2 className={h2}>Programs / services</h2>
      {programs.map(program)}

      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-semibold">
          Social inclusion sectors (use only if your form has this section)
        </summary>
        <div className="mt-3">{sectors.map(program)}</div>
      </details>

      <h2 className={h2}>Clientele, feedback and online engagement</h2>
      {[
        ["onsite", "Total number of on-site library clients (QR scans + logbook)", auto.visits],
        ["offsite", "Total number of off-site library clients"],
        ["email", "Inquiries answered via email"],
        ["phone", "Inquiries answered via phone, mobile call or text"],
        ["platform", "Inquiries answered via online platform (FB Messenger, Viber, etc.)"],
      ].map(([k, label, hint]) => (
        <div key={k} className="border-b border-gray-100 py-1.5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span>{label}</span>
            <span className="shrink-0"><input type="number" min="0" className={field + " w-24"} {...bind(k)} /><Copy text={n(k)} /></span>
          </div>
          {hint !== undefined && (
            <p className="mt-1 text-xs text-gray-500">
              System hint: {hint} visit(s) logged this month by QR scans and the Log visit button ({auto.visitors} different
              patron(s)). {auto.activePatrons} patron(s) borrowed or returned a book. Walk-ins who weren&apos;t scanned are not counted.{" "}
              <button type="button" className="no-print underline" onClick={() => setV((s) => ({ ...s, [k]: String(hint) }))}>
                Use this number
              </button>
            </p>
          )}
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
      {csatMismatch && (
        <p className="mt-1 text-xs font-semibold text-red-600">The two rating groups don&apos;t add up to the total respondents.</p>
      )}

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