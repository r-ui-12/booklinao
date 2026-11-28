import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabaseServer";
import EditBookForm from "./EditBookForm";

export const dynamic = "force-dynamic";

export default async function EditBookPage({ params }) {
  const { id } = await params;

  const { data: book } = await supabaseServer()
    .from("books")
    .select("book_id, isbn, title, author, publisher, publication_year, genre, description, accession_number, total_copies, date_received, call_class, edition, volumes, pages, source_of_fund, cost_price, remarks")
    .eq("book_id", id)
    .maybeSingle();

  if (!book) notFound();

  return (
    <main className="mx-auto max-w-xl p-6">
      <Link href="/admin/books" className="mb-3 inline-block text-sm underline">← Back to books</Link>
      <h1 className="mb-6 text-2xl font-bold">Edit Book</h1>
      <EditBookForm book={book} />
    </main>
  );
}