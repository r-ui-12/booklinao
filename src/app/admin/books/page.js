import Link from "next/link";
import { supabaseServer } from "@/lib/supabaseServer";
import RowAction from "./RowAction";
import { ARCHIVE_REASONS } from "@/lib/weeding";

export const dynamic = "force-dynamic";

export default async function BooksPage({ searchParams }) {
  const { q = "" } = await searchParams;
  const term = q.replace(/[,()%]/g, " ").trim();

  let query = supabaseServer()
    .from("books")
    .select("book_id, title, author, isbn, accession_number, total_copies, available_copies")
    .is("archived_at", null)
    .order("date_added", { ascending: false })
    .limit(100);

  if (term) {
    query = query.or(`title.ilike.%${term}%,author.ilike.%${term}%,isbn.ilike.%${term}%,accession_number.ilike.%${term}%`);
  }

  const { data: books, error } = await query;

  return (
    <main className="mx-auto max-w-5xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Manage Books</h1>
        <div className="flex items-center gap-3">
          <Link href="/admin/books/archive" className="text-sm underline">
            Archive &amp; weeding
          </Link>
          <Link href="/admin/books/new" className="rounded bg-black px-4 py-2 text-sm font-semibold text-white">
            + Add a Book
          </Link>
        </div>
      </div>

      <form className="mb-4 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search title, author, ISBN, or accession number"
          className="w-full rounded border border-gray-300 px-3 py-2 text-sm text-black bg-white"
        />
        <button className="rounded border border-gray-300 px-4 py-2 text-sm font-semibold">Search</button>
      </form>

      {error && <p className="mb-4 text-sm font-semibold text-red-600">Could not load books: {error.message}</p>}

      <p className="mb-2 text-xs text-gray-500">
        {books?.length ?? 0} book{books?.length === 1 ? "" : "s"} shown (newest first, up to 100)
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-xs uppercase text-gray-500">
              <th className="py-2 pr-4">Title</th>
              <th className="py-2 pr-4">Author</th>
              <th className="py-2 pr-4">ISBN</th>
              <th className="py-2 pr-4">Accession #</th>
              <th className="py-2 pr-4">Available</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {books?.length === 0 && (
              <tr><td colSpan="6" className="py-6 text-gray-500">No books found.</td></tr>
            )}
            {books?.map((b) => (
              <tr key={b.book_id} className="border-b border-gray-200">
                <td className="py-3 pr-4 font-medium">{b.title}</td>
                <td className="py-3 pr-4">{b.author}</td>
                <td className="py-3 pr-4">{b.isbn || "—"}</td>
                <td className="py-3 pr-4">{b.accession_number || "—"}</td>
                <td className="py-3 pr-4">{b.available_copies} / {b.total_copies}</td>
                <td className="py-3 whitespace-nowrap">
                  <Link href={`/admin/books/${b.book_id}/edit`} className="mr-4 underline">Edit</Link>
                  <RowAction
                    kind="archive"
                    bookId={b.book_id}
                    label="Archive"
                    reasons={ARCHIVE_REASONS}
                    confirmText={`Archive "${b.title}"? It will be hidden from the public catalog and can be restored.`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}