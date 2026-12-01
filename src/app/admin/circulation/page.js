import { supabaseServer } from "@/lib/supabaseServer";
import { todayManila } from "@/lib/dates";
import CirculationDesk from "./CirculationDesk";
import ReturnButton from "./ReturnButton";
import RenewButton from "./RenewButton";

export const dynamic = "force-dynamic";

export default async function CirculationPage({ searchParams }) {
  const { card } = await searchParams;
  const supabase = supabaseServer();
  const today = todayManila();

  const { data: loans, error } = await supabase
    .from("loans")
    .select("loan_id, book_id, patron_id, borrow_date, due_date, renewals")
    .is("return_date", null)
    .order("due_date", { ascending: true });

  const bookIds = [...new Set((loans ?? []).map((l) => l.book_id))];
  const patronIds = [...new Set((loans ?? []).map((l) => l.patron_id))];

  const [{ data: books }, { data: patrons }] = await Promise.all([
    bookIds.length
      ? supabase.from("books").select("book_id, title, accession_number").in("book_id", bookIds)
      : { data: [] },
    patronIds.length
      ? supabase.from("patrons").select("patron_id, full_name, digital_card_number").in("patron_id", patronIds)
      : { data: [] },
  ]);

  const bookMap = Object.fromEntries((books ?? []).map((b) => [b.book_id, b]));
  const patronMap = Object.fromEntries((patrons ?? []).map((p) => [p.patron_id, p]));

  const daysLate = (due) => Math.round((Date.parse(today) - Date.parse(due)) / 86400000);
  const overdueCount = (loans ?? []).filter((l) => l.due_date < today).length;

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Circulation</h1>

        <CirculationDesk initialCard={typeof card === "string" ? card : ""} />

      <h2 className="mb-1 text-lg font-bold">All current loans</h2>
      <p className="mb-3 text-xs text-gray-500">
        {loans?.length ?? 0} active loan{loans?.length === 1 ? "" : "s"}
        {overdueCount > 0 && <span className="font-semibold text-red-600"> · {overdueCount} overdue</span>}
      </p>

      {error && <p className="mb-4 text-sm font-semibold text-red-600">Could not load loans: {error.message}</p>}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-xs uppercase text-gray-500">
              <th className="py-2 pr-4">Book</th>
              <th className="py-2 pr-4">Borrower</th>
              <th className="py-2 pr-4">Borrowed</th>
              <th className="py-2 pr-4">Due</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {loans?.length === 0 && (
              <tr><td colSpan="5" className="py-6 text-gray-500">No books are currently borrowed.</td></tr>
            )}
            {loans?.map((l) => {
              const book = bookMap[l.book_id];
              const patron = patronMap[l.patron_id];
              const late = l.due_date < today;
              return (
                <tr key={l.loan_id} className="border-b border-gray-200">
                  <td className="py-3 pr-4 font-medium">{book?.title ?? "Unknown book"}</td>
                  <td className="py-3 pr-4">
                    {patron?.full_name ?? "Unknown"}{" "}
                    <span className="font-mono text-xs text-gray-500">{patron?.digital_card_number}</span>
                  </td>
                  <td className="py-3 pr-4">{l.borrow_date}</td>
                  <td className={`py-3 pr-4 ${late ? "font-bold text-red-600" : ""}`}>
                    {l.due_date}
                    {late && ` (${daysLate(l.due_date)} day${daysLate(l.due_date) === 1 ? "" : "s"} overdue)`}
                  </td>
                  <td className="py-3 whitespace-nowrap">
                    {!late && !(l.renewals >= 1) && <RenewButton loanId={l.loan_id} />}
                    {l.renewals >= 1 && <span className="mr-2 text-xs text-gray-500">Renewed</span>}
                    <ReturnButton loanId={l.loan_id} title={book?.title ?? "this book"} />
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