import Link from "next/link";
import { redirect } from "next/navigation";
import PublicNav from "@/components/PublicNav";
import CancelMyReservation from "@/components/CancelMyReservation";
import { getPatronSession } from "@/lib/patronSession";
import { supabaseServer } from "@/lib/supabaseServer";
import { todayManila } from "@/lib/dates";
import { expireStaleHolds, parseStamp, HOLD_DAYS } from "@/lib/reservations";
import { patronLogout } from "./actions";
import SignOutButton from "@/components/SignOutButton";
import { POLICY, onProbation } from "@/lib/policy";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getPatronSession();
  if (!session) redirect("/signin");

  const supabase = supabaseServer();
  await expireStaleHolds(supabase);

  const { data: patron } = await supabase
    .from("patrons")
    .select("patron_id, full_name, digital_card_number, contact_number, email, status, must_change_password, probation_until, clean_return_streak")
    .eq("patron_id", session.patronId)
    .maybeSingle();

  if (!patron) redirect("/signin");
  if (patron.must_change_password) redirect("/account/password");

  const [{ data: loans }, { data: reservations }] = await Promise.all([
    supabase
      .from("loans")
      .select("loan_id, book_id, borrow_date, due_date, return_date, renewals")
      .eq("patron_id", patron.patron_id)
      .order("borrow_date", { ascending: false })
      .limit(30),
    supabase
      .from("reservations")
      .select("reservation_id, book_id, queue_position, status, notified_date")
      .eq("patron_id", patron.patron_id)
      .in("status", ["Waiting", "Ready"])
      .order("reservation_date", { ascending: true }),
  ]);

  const bookIds = [
    ...new Set([...(loans ?? []).map((l) => l.book_id), ...(reservations ?? []).map((r) => r.book_id)]),
  ];
  const { data: books } = bookIds.length
    ? await supabase.from("books").select("book_id, title, author").in("book_id", bookIds)
    : { data: [] };
  const bookMap = Object.fromEntries((books ?? []).map((b) => [b.book_id, b]));

  const today = todayManila();
  const active = (loans ?? []).filter((l) => !l.return_date);
  const history = (loans ?? []).filter((l) => l.return_date);
  const fmtDate = (d) =>
    d.toLocaleDateString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium" });

  return (
    <div className="bl-page">
      <PublicNav />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-black">{patron.full_name}</h1>
            <p className="font-mono text-sm text-gray-600">Card {patron.digital_card_number}</p>
            <p className="text-sm text-gray-500">
              {patron.contact_number}
              {patron.email ? ` · ${patron.email}` : ""}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 text-sm">
            <SignOutButton action={patronLogout} className="rounded border border-gray-300 px-4 py-1.5 font-semibold text-black">Sign out</SignOutButton>
            <Link href="/account/password" className="text-gray-500 underline">Change password</Link>
          </div>
        </div>

        {onProbation(patron) && (
          <p className="bl-notice" style={{ marginTop: 0 }}>
            Probation until {patron.probation_until}: you can borrow 1 book at a time.
            {" "}{POLICY.CLEAN_RETURNS_TO_CLEAR - (patron.clean_return_streak || 0)} on-time return(s) left to clear it.
          </p>
        )}

        <h2 className="mb-2 text-lg font-bold text-black">My reservations</h2>
        {reservations?.length === 0 && (
          <p className="mb-8 text-sm text-gray-500">
            You have no reservations. Find a book in the <Link href="/catalog" className="underline">catalog</Link> and press Reserve.
          </p>
        )}
        <div className="mb-8 space-y-3">
          {reservations?.map((r) => {
            const b = bookMap[r.book_id];
            const holdUntil =
              r.status === "Ready" && r.notified_date
                ? fmtDate(new Date(parseStamp(r.notified_date).getTime() + HOLD_DAYS * 86400000))
                : null;
            return (
              <div key={r.reservation_id} className="rounded border border-gray-200 p-4">
                <Link href={`/books/${r.book_id}`} className="font-semibold text-black underline">
                  {b?.title ?? "Unknown book"}
                </Link>
                <p className="mb-2 text-sm text-gray-600">
                  {r.status === "Ready"
                    ? `Ready! Pick it up at the library by ${holdUntil} and bring a valid ID.`
                    : `Waiting in line: you are number ${r.queue_position}.`}
                </p>
                <CancelMyReservation reservationId={r.reservation_id} title={b?.title ?? "this book"} />
              </div>
            );
          })}
        </div>

        <h2 className="mb-2 text-lg font-bold text-black">Borrowed books</h2>
        {active.length === 0 ? (
          <p className="mb-8 text-sm text-gray-500">You don&apos;t have any books checked out.</p>
        ) : (
          <table className="mb-8 w-full text-left text-sm text-black">
            <thead>
              <tr className="border-b border-gray-300 text-xs uppercase text-gray-500">
                <th className="py-2 pr-4">Book</th>
                <th className="py-2 pr-4">Borrowed</th>
                <th className="py-2">Due</th>
              </tr>
            </thead>
            <tbody>
              {active.map((l) => {
                const late = l.due_date < today;
                return (
                  <tr key={l.loan_id} className="border-b border-gray-200">
                    <td className="py-3 pr-4 font-medium">{bookMap[l.book_id]?.title ?? "Unknown book"}</td>
                    <td className="py-3 pr-4">{l.borrow_date}</td>
                    <td className={`py-3 ${late ? "font-bold text-red-600" : ""}`}>
                      {l.due_date}
                      {late && " (overdue)"}
                      {!late && l.renewals >= 1 && <span style={{ display: "block", fontSize: 12, color: "var(--muted)" }}>Renewed</span>}
                      {!late && !(l.renewals >= 1) && (
                        <span style={{ display: "block", fontSize: 12, color: "var(--muted)" }}>
                          Renew at the desk on or before this date
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {history.length > 0 && (
          <>
            <h2 className="mb-2 text-lg font-bold text-black">Past loans</h2>
            <table className="w-full text-left text-sm text-black">
              <thead>
                <tr className="border-b border-gray-300 text-xs uppercase text-gray-500">
                  <th className="py-2 pr-4">Book</th>
                  <th className="py-2">Returned</th>
                </tr>
              </thead>
              <tbody>
                {history.map((l) => (
                  <tr key={l.loan_id} className="border-b border-gray-200">
                    <td className="py-3 pr-4">{bookMap[l.book_id]?.title ?? "Unknown book"}</td>
                    <td className="py-3">{l.return_date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </main>
    </div>
  );
}