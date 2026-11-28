import { supabaseServer } from "@/lib/supabaseServer";
import { todayManila, addDays } from "@/lib/dates";
import { WEEDING, ARCHIVE_REASONS } from "@/lib/weeding";
import RowAction from "../RowAction";

export const dynamic = "force-dynamic";

export default async function ArchivePage() {
  const supabase = supabaseServer();
  const today = todayManila();
  const unusedBefore = addDays(today, -WEEDING.UNUSED_DAYS);
  const addedBefore = addDays(today, -WEEDING.MIN_AGE_DAYS);

  const [{ data: cand }, { data: holds }, { data: archived }] = await Promise.all([
    supabase
      .from("book_usage")
      .select("book_id, title, author, accession_number, date_added, total_copies, available_copies, times_borrowed, last_borrowed")
      .is("archived_at", null)
      .lt("date_added", addedBefore)
      .or(`last_borrowed.is.null,last_borrowed.lt.${unusedBefore}`)
      .order("last_borrowed", { ascending: true, nullsFirst: true })
      .limit(200),
    supabase.from("reservations").select("book_id").in("status", ["Waiting", "Ready"]),
    supabase
      .from("book_usage")
      .select("book_id, title, author, accession_number, archived_at, archive_reason")
      .not("archived_at", "is", null)
      .order("archived_at", { ascending: false })
      .limit(200),
  ]);

  const held = new Set((holds ?? []).map((h) => h.book_id));
  const candidates = (cand ?? []).filter((b) => b.available_copies >= b.total_copies && !held.has(b.book_id));
  const th = "py-2 pr-4";

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-1 text-2xl font-bold">Archive &amp; weeding</h1>
      <p className="mb-6 text-sm text-gray-500">
        Archived books are hidden from the public catalog but kept with their history. Restore them any time.
      </p>

      <h2 className="mb-1 text-lg font-bold">Weeding suggestions ({candidates.length})</h2>
      <p className="mb-3 text-xs text-gray-500">
        Not borrowed in the last {Math.round(WEEDING.UNUSED_DAYS / 365 * 10) / 10} years, in the collection for over{" "}
        {Math.round(WEEDING.MIN_AGE_DAYS / 365 * 10) / 10} year(s), all copies on the shelf, no reservations.
        These are suggestions only. The librarian decides.
      </p>
      <div className="mb-10 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-xs uppercase text-gray-500">
              <th className={th}>Title</th><th className={th}>Author</th><th className={th}>Accession #</th>
              <th className={th}>Times borrowed</th><th className={th}>Last borrowed</th><th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {candidates.length === 0 && <tr><td colSpan="6" className="py-6 text-gray-500">No suggestions right now.</td></tr>}
            {candidates.map((b) => (
              <tr key={b.book_id} className="border-b border-gray-200">
                <td className="py-3 pr-4 font-medium">{b.title}</td>
                <td className="py-3 pr-4">{b.author}</td>
                <td className="py-3 pr-4">{b.accession_number || "—"}</td>
                <td className="py-3 pr-4">{b.times_borrowed}</td>
                <td className="py-3 pr-4">{b.last_borrowed ?? "Never"}</td>
                <td className="py-3">
                  <RowAction kind="archive" bookId={b.book_id} label="Archive" reasons={ARCHIVE_REASONS}
                    confirmText={`Archive "${b.title}"? It will be hidden from the public catalog.`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mb-3 text-lg font-bold">Archived books ({archived?.length ?? 0})</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-xs uppercase text-gray-500">
              <th className={th}>Title</th><th className={th}>Author</th><th className={th}>Reason</th>
              <th className={th}>Archived</th><th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {(archived ?? []).length === 0 && <tr><td colSpan="5" className="py-6 text-gray-500">Nothing archived yet.</td></tr>}
            {(archived ?? []).map((b) => (
              <tr key={b.book_id} className="border-b border-gray-200">
                <td className="py-3 pr-4 font-medium">{b.title}</td>
                <td className="py-3 pr-4">{b.author}</td>
                <td className="py-3 pr-4">{b.archive_reason ?? "—"}</td>
                <td className="py-3 pr-4">{String(b.archived_at).slice(0, 10)}</td>
                <td className="py-3 whitespace-nowrap">
                  <span className="mr-4"><RowAction kind="restore" bookId={b.book_id} label="Restore" /></span>
                  <RowAction kind="remove" bookId={b.book_id} label="Delete permanently"
                    confirmText={`Permanently delete "${b.title}"? This cannot be undone.`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}