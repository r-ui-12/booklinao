import { supabaseServer } from "@/lib/supabaseServer";
import { expireStaleHolds, parseStamp, HOLD_DAYS } from "@/lib/reservations";
import CancelButton from "./CancelButton";

export const dynamic = "force-dynamic";

const fmt = (d) =>
  d.toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" });

export default async function ReservationsPage() {
  const supabase = supabaseServer();

  await expireStaleHolds(supabase);

  const { data: rows, error } = await supabase
    .from("reservations")
    .select("reservation_id, book_id, patron_id, reservation_date, queue_position, status, notified_date")
    .in("status", ["Waiting", "Ready"])
    .order("book_id", { ascending: true })
    .order("reservation_date", { ascending: true });

  const bookIds = [...new Set((rows ?? []).map((r) => r.book_id))];
  const patronIds = [...new Set((rows ?? []).map((r) => r.patron_id))];

  const [{ data: books }, { data: patrons }] = await Promise.all([
    bookIds.length
      ? supabase.from("books").select("book_id, title, accession_number").in("book_id", bookIds)
      : { data: [] },
    patronIds.length
      ? supabase.from("patrons").select("patron_id, full_name, digital_card_number, contact_number").in("patron_id", patronIds)
      : { data: [] },
  ]);

  const bookMap = Object.fromEntries((books ?? []).map((b) => [b.book_id, b]));
  const patronMap = Object.fromEntries((patrons ?? []).map((p) => [p.patron_id, p]));

  const ready = (rows ?? []).filter((r) => r.status === "Ready");
  const waiting = (rows ?? []).filter((r) => r.status === "Waiting");

  const holdExpiry = (r) => fmt(new Date(parseStamp(r.notified_date).getTime() + HOLD_DAYS * 86400000));

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-1 text-2xl font-bold">Reservations</h1>
      <p className="mb-6 text-xs text-gray-500">
        A patron picks up a held book at the desk. Check it out to them in Circulation and the reservation completes.
      </p>

      {error && <p className="mb-4 text-sm font-semibold text-red-600">Could not load reservations: {error.message}</p>}

      <h2 className="mb-2 text-lg font-bold">Ready for pickup ({ready.length})</h2>
      <div className="mb-8 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-xs uppercase text-gray-500">
              <th className="py-2 pr-4">Book</th>
              <th className="py-2 pr-4">Patron</th>
              <th className="py-2 pr-4">Mobile</th>
              <th className="py-2 pr-4">Hold until</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {ready.length === 0 && (
              <tr><td colSpan="5" className="py-6 text-gray-500">No copies are being held right now.</td></tr>
            )}
            {ready.map((r) => {
              const b = bookMap[r.book_id];
              const p = patronMap[r.patron_id];
              return (
                <tr key={r.reservation_id} className="border-b border-gray-200">
                  <td className="py-3 pr-4 font-medium">
                    {b?.title ?? "Unknown book"}
                    {b?.accession_number && <span className="ml-1 text-xs text-gray-500">#{b.accession_number}</span>}
                  </td>
                  <td className="py-3 pr-4">
                    {p?.full_name ?? "Unknown"}{" "}
                    <span className="font-mono text-xs text-gray-500">{p?.digital_card_number}</span>
                  </td>
                  <td className="py-3 pr-4">{p?.contact_number}</td>
                  <td className="py-3 pr-4">{holdExpiry(r)}</td>
                  <td className="py-3 whitespace-nowrap">
                    <CancelButton reservationId={r.reservation_id} title={b?.title ?? "this book"} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2 className="mb-2 text-lg font-bold">Waiting in line ({waiting.length})</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-xs uppercase text-gray-500">
              <th className="py-2 pr-4">Book</th>
              <th className="py-2 pr-4">Position</th>
              <th className="py-2 pr-4">Patron</th>
              <th className="py-2 pr-4">Reserved on</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {waiting.length === 0 && (
              <tr><td colSpan="5" className="py-6 text-gray-500">Nobody is waiting for a book.</td></tr>
            )}
            {waiting.map((r) => {
              const b = bookMap[r.book_id];
              const p = patronMap[r.patron_id];
              return (
                <tr key={r.reservation_id} className="border-b border-gray-200">
                  <td className="py-3 pr-4 font-medium">{b?.title ?? "Unknown book"}</td>
                  <td className="py-3 pr-4">#{r.queue_position}</td>
                  <td className="py-3 pr-4">
                    {p?.full_name ?? "Unknown"}{" "}
                    <span className="font-mono text-xs text-gray-500">{p?.digital_card_number}</span>
                  </td>
                  <td className="py-3 pr-4">{fmt(parseStamp(r.reservation_date))}</td>
                  <td className="py-3 whitespace-nowrap">
                    <CancelButton reservationId={r.reservation_id} title={b?.title ?? "this book"} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}