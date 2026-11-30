import Link from "next/link";
import { supabaseServer } from "@/lib/supabaseServer";
import RowAction from "./RowAction";
import BulkBar from "./BulkBar";
import SectionFilter from "./SectionFilter";
import TagPanel from "./TagPanel";
import DescribePanel from "./DescribePanel";
import { ARCHIVE_REASONS } from "@/lib/weeding";
import { SECTIONS } from "@/lib/sections";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function BooksPage({ searchParams }) {
  const { q = "", section = "" } = await searchParams;
  const term = q.replace(/[,()%]/g, " ").trim();
  const supabase = supabaseServer();

  let query = supabase
    .from("books")
    .select("book_id, title, author, isbn, accession_number, sections, sections_source, description_source, total_copies, available_copies")
    .is("archived_at", null)
    .order("date_added", { ascending: false })
    .limit(200);

  if (section === "_ai") query = query.eq("sections_source", "ai");
  else if (section === "_untagged") query = query.eq("sections_source", "default");
  else if (section === "_dai") query = query.eq("description_source", "ai");
  else if (SECTIONS.includes(section)) query = query.contains("sections", [section]);

  if (term) {
    query = query.or(`title.ilike.%${term}%,author.ilike.%${term}%,isbn.ilike.%${term}%,accession_number.ilike.%${term}%`);
  }

  const [{ data: books, error }, { count: untagged }, { count: noDesc }] = await Promise.all([
    query,
    supabase
      .from("books")
      .select("book_id", { count: "exact", head: true })
      .eq("sections_source", "default")
      .is("archived_at", null),
    supabase
      .from("books")
      .select("book_id", { count: "exact", head: true })
      .eq("description_source", "none")
      .is("archived_at", null),
  ]);

  return (
    <main className="mx-auto max-w-6xl p-6">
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

      {untagged > 0 && <TagPanel untagged={untagged} />}
      {noDesc > 0 && <DescribePanel missing={noDesc} />}
      <p className="mb-4 text-sm">
        <Link href="/admin/books/descriptions" className="underline">Write missing descriptions by hand →</Link>
      </p>

      <form className="mb-4 flex flex-wrap gap-2">
        <input
          key={q}
          name="q"
          defaultValue={q}
          placeholder="Search title, author, ISBN, or accession number"
          className="min-w-[220px] flex-1 rounded border border-gray-300 px-3 py-2 text-sm text-black bg-white"
        />
        <SectionFilter section={section} />
        <input type="hidden" name="section" value={section} readOnly />
        <button className="rounded border border-gray-300 px-4 py-2 text-sm font-semibold">Search</button>
      </form>

      {error && <p className="mb-4 text-sm font-semibold text-red-600">Could not load books: {error.message}</p>}

      <p className="mb-2 text-xs text-gray-500">
        {books?.length ?? 0} book{books?.length === 1 ? "" : "s"} shown (newest first, up to 200)
      </p>

      <BulkBar />

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-xs uppercase text-gray-500">
              <th className="py-2 pr-2"></th>
              <th className="py-2 pr-4">Title</th>
              <th className="py-2 pr-4">Author</th>
              <th className="py-2 pr-4">Sections</th>
              <th className="py-2 pr-4">Accession #</th>
              <th className="py-2 pr-4">Available</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {books?.length === 0 && (
              <tr><td colSpan="7" className="py-6 text-gray-500">No books found.</td></tr>
            )}
            {books?.map((b) => (
              <tr key={b.book_id} className="border-b border-gray-200">
                <td className="py-3 pr-2">
                  <input type="checkbox" name="ids" value={b.book_id} form="bulk-form" />
                </td>
                <td className="py-3 pr-4 font-medium">
                  {b.title}
                  {b.description_source === "ai" && (
                    <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">AI desc</span>
                  )}
                </td>
                <td className="py-3 pr-4">{b.author}</td>
                <td className="max-w-[200px] py-3 pr-4">
                  {b.sections_source === "default" ? (
                    <span className="text-gray-400">not tagged</span>
                  ) : (
                    (b.sections ?? []).join(", ")
                  )}
                  {b.sections_source === "ai" && (
                    <span className="ml-1.5 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">AI</span>
                  )}
                </td>
                <td className="py-3 pr-4">{b.accession_number || "—"}</td>
                <td className="py-3 pr-4">{b.available_copies} / {b.total_copies}</td>
                <td className="py-3 align-top">
                  <div className="flex flex-col items-start gap-1">
                    <Link href={`/admin/books/${b.book_id}/edit`} className="underline">Edit</Link>
                    <RowAction
                      kind="archive"
                      bookId={b.book_id}
                      label="Archive"
                      reasons={ARCHIVE_REASONS}
                      confirmText={`Archive "${b.title}"? It will be hidden from the public catalog and can be restored.`}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}