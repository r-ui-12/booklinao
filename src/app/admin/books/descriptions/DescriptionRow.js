"use client";

import { useActionState } from "react";
import { saveDescription } from "../describeActions";

export default function DescriptionRow({ book }) {
  const [state, formAction, pending] = useActionState(saveDescription.bind(null, book.book_id), null);
  const q = encodeURIComponent(`${book.title} ${book.author} book`);
  const meta = [book.publisher, book.publication_year, book.accession_number && `#${book.accession_number}`]
    .filter(Boolean)
    .join(" · ");

  return (
    <form action={formAction} className="border-b border-gray-200 py-3">
      <p className="font-medium">
        {book.title} <span className="font-normal text-gray-500">by {book.author}</span>
      </p>
      <p className="mb-1 text-xs text-gray-500">
        {meta}
        <a href={`https://www.google.com/search?q=${q}`} target="_blank" rel="noreferrer" className="ml-2 underline">
          Search the web ↗
        </a>
      </p>
      <textarea
        name="description"
        rows={2}
        defaultValue={book.description_source === "auto" ? book.description ?? "" : ""}
        placeholder="Write 1 to 3 sentences about this book"
        className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-sm text-black"
      />
      <div className="mt-1 flex items-center gap-3">
        <button disabled={pending} className="rounded bg-black px-3 py-1 text-sm font-semibold text-white disabled:opacity-50">
          {pending ? "Saving…" : "Save"}
        </button>
        {state && <span className={`text-xs font-semibold ${state.ok ? "text-green-600" : "text-red-600"}`}>{state.message}</span>}
      </div>
    </form>
  );
}