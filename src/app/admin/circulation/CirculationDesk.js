"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import Combobox from "./Combobox";
import { checkoutBook, returnLoan, idStatus, confirmIdChecked, logVisit } from "./actions"; 

export default function CirculationDesk({ initialCard = "" }) {
  const [qrPending, setQrPending] = useState(false);
  const [patron, setPatron] = useState(null);
  const [summary, setSummary] = useState(null);
  const [idOk, setIdOk] = useState(true);
  const [book, setBook] = useState(null);
  const [message, setMessage] = useState(null);
  const [pending, startTransition] = useTransition();

  const loadSummary = useCallback(async (id) => {
    const res = await fetch(`/api/admin/search?type=summary&id=${id}`);
    setSummary(res.ok ? await res.json() : null);
  }, []);

  const pickPatron = (p, viaQr = false) => {
    setQrPending(!!(p && viaQr));
    setPatron(p);
    setBook(null);
    setMessage(null);
    setSummary(null);
    setIdOk(true);
    if (p) {
      loadSummary(p.id);
      idStatus(p.id).then((ok) => setIdOk(ok !== false));
    }
  };

  useEffect(() => {
    if (!initialCard) return;
    (async () => {
      const res = await fetch(`/api/admin/search?type=patron&q=${encodeURIComponent(initialCard)}`);
      const { items = [] } = res.ok ? await res.json() : {};
      const hit = items.find((i) => i.sub.startsWith(initialCard));
      if (hit) pickPatron(hit, true);
      else setMessage({ ok: false, text: `No patron found for card ${initialCard}.` });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCard]);

  const run = (fn, after) =>
    startTransition(async () => {
      const res = await fn();
      setMessage({ ok: res.ok, text: res.message });
      await loadSummary(patron.id);
      if (res.ok && after) after();
    });

  const checkoutSelected = () => run(() => checkoutBook(patron.id, book.id), () => setBook(null));
  const checkoutHold = (h) => run(() => checkoutBook(patron.id, h.book_id));
  const doReturn = (l) => {
    if (!confirm(`Mark "${l.title}" as returned?`)) return;
    run(() => returnLoan(l.loan_id));
  };

  return (
    <section className="mb-8 rounded-2xl border border-gray-200 p-5">
      <h2 className="mb-4 text-lg font-bold">Check out a book</h2>

      <Combobox
        label="1. Find the patron"
        placeholder="Type a name, card number, or mobile number"
        type="patron"
        selected={patron}
        onSelect={pickPatron}
        onClear={() => pickPatron(null)}
      />

      {patron && !summary && <p className="mt-4 text-sm text-gray-500">Loading…</p>}

      {patron && summary && (
        <div className="mt-4 space-y-4 rounded-xl bg-gray-50 p-4 text-sm text-black">
          {qrPending && (
            <div className="rounded-xl border border-blue-300 bg-blue-50 p-3 text-blue-900">
              <p className="font-semibold">Opened from the patron&apos;s QR card.</p>
              <p className="text-xs">A QR can be shared or screenshotted. Check their physical ID first.</p>
              <button
                onClick={async () => {
                  await logVisit(patron.id);
                  setQrPending(false);
                  setMessage({ ok: true, text: "Visit logged for today." });
                }}
                className="mt-2 rounded-full bg-black px-4 py-1.5 text-xs font-semibold text-white"
              >
                ID checked, continue
              </button>
            </div>
          )}
            {!idOk && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-900">
              <p className="font-semibold">Registered online: ID not yet checked in person.</p>
              <p className="text-xs">Compare their original ID with the details above, then confirm.</p>
              <button
                onClick={async () => {
                  await confirmIdChecked(patron.id);
                  setIdOk(true);
                }}
                className="mt-2 rounded-full bg-black px-4 py-1.5 text-xs font-semibold text-white"
              >
                Confirm ID checked
              </button>
            </div>
          )}
          <p>
            <span className="font-semibold">{summary.patron.name}</span>{" "}
            <span className="font-mono text-xs text-gray-500">{summary.patron.card}</span>
            {" · "}{summary.patron.mobile}
            <button
              type="button"
              onClick={async () => {
                const r = await logVisit(patron.id);
                setMessage({ ok: r.ok, text: r.ok ? "Visit logged for today." : r.message });
              }}
              className="ml-2 rounded-full border border-gray-300 px-3 py-0.5 text-xs font-semibold"
            >
              Log visit
            </button>
            {summary.patron.status !== "Active" && (
              <span className="ml-2 font-semibold text-red-600">({summary.patron.status})</span>
            )}
          </p>

          {summary.holds.length > 0 && (
            <div>
              <p className="mb-1 font-semibold text-green-700">Reserved and ready for pickup</p>
              {summary.holds.map((h) => (
                <div key={h.reservation_id} className="flex items-center justify-between gap-3 border-t border-gray-200 py-2">
                  <span>
                    {h.title}
                    {h.accession && <span className="ml-1 text-xs text-gray-500">#{h.accession}</span>}
                    <span className="block text-xs text-gray-500">Held until {h.holdUntil}</span>
                  </span>
                  <button
                    onClick={() => checkoutHold(h)}
                    disabled={pending || qrPending}
                    className="shrink-0 rounded-full bg-black px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    Check out
                  </button>
                </div>
              ))}
            </div>
          )}

          <div>
            <p className="mb-1 font-semibold">Currently borrowed ({summary.loans.length})</p>
            {summary.loans.length === 0 && <p className="text-gray-500">Nothing borrowed.</p>}
            {summary.loans.map((l) => (
              <div key={l.loan_id} className="flex items-center justify-between gap-3 border-t border-gray-200 py-2">
                <span>
                  {l.title}
                  <span className={`block text-xs ${l.overdue ? "font-bold text-red-600" : "text-gray-500"}`}>
                    Due {l.due_date}{l.overdue && " (overdue)"}
                  </span>
                </span>
                <button
                  onClick={() => doReturn(l)}
                  disabled={pending}
                  className="shrink-0 text-xs underline disabled:opacity-50"
                >
                  Mark returned
                </button>
              </div>
            ))}
          </div>

          {summary.waiting.length > 0 && (
            <div>
              <p className="mb-1 font-semibold">Waiting in line</p>
              {summary.waiting.map((w) => (
                <p key={w.reservation_id} className="border-t border-gray-200 py-2 text-gray-600">
                  {w.title} <span className="text-xs">(number {w.position})</span>
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {patron && (
        <div className="mt-5">
          <Combobox
            label="2. Find another book to check out"
            placeholder="Type a title, author, accession number, or ISBN"
            type="book"
            selected={book}
            onSelect={setBook}
            onClear={() => setBook(null)}
          />
          <button
            onClick={checkoutSelected}
            disabled={!book || pending || qrPending}
            className="mt-3 rounded-full bg-black px-6 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            {pending ? "Working…" : "Check out"}
          </button>
        </div>
      )}

      {message && (
        <p className={`mt-4 text-sm font-semibold ${message.ok ? "text-green-600" : "text-red-600"}`}>
          {message.text}
        </p>
      )}
    </section>
  );
}