import Link from "next/link";
import { supabaseServer } from "@/lib/supabaseServer";
import DescriptionRow from "./DescriptionRow";

export const dynamic = "force-dynamic";

export default async function DescriptionsPage() {
  const { data: books, error } = await supabaseServer()
    .from("books")
    .select("book_id, title, author, publisher, publication_year, accession_number, description, description_source")
    .in("description_source", ["unknown", "auto", "none"])
    .is("archived_at", null)
    .order("title")
    .limit(100);

  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/admin/books" className="mb-3 inline-block text-sm underline">← Back to books</Link>
      <h1 className="mb-1 text-2xl font-bold">Books that need a description</h1>
      <p className="mb-5 text-xs text-gray-500">
        Type a short description for each book and press Save. It disappears from this list once saved. Use
        &quot;Search the web&quot; if you need to look the book up.
      </p>
      {error && <p className="mb-4 text-sm font-semibold text-red-600">Could not load: {error.message}</p>}
      <p className="mb-2 text-xs text-gray-500">{books?.length ?? 0} book(s) shown (first 100, A to Z)</p>
      {books?.length === 0 && <p className="py-6 text-sm text-gray-500">Every book has a description. 🎉</p>}
      {books?.map((b) => <DescriptionRow key={b.book_id} book={b} />)}
    </main>
  );
}