"use client";

import { useActionState } from "react";
import { updateBook } from "../../actions";

const input =
  "w-full rounded border border-gray-300 px-3 py-2 text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400";
const label = "block text-sm font-semibold mb-1";

export default function EditBookForm({ book }) {
  const [state, formAction, pending] = useActionState(updateBook.bind(null, book.book_id), null);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className={label}>ISBN</label>
        <input name="isbn" defaultValue={book.isbn ?? ""} className={input} />
      </div>
      <div>
        <label className={label}>Title *</label>
        <input name="title" defaultValue={book.title} className={input} required />
      </div>
      <div>
        <label className={label}>Author *</label>
        <input name="author" defaultValue={book.author} className={input} required />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={label}>Publisher</label>
          <input name="publisher" defaultValue={book.publisher ?? ""} className={input} />
        </div>
        <div>
          <label className={label}>Publication year</label>
          <input name="publication_year" type="number" defaultValue={book.publication_year ?? ""} className={input} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={label}>Genre</label>
          <input name="genre" defaultValue={book.genre ?? ""} className={input} />
        </div>
        <div>
          <label className={label}>Accession number</label>
          <input name="accession_number" defaultValue={book.accession_number ?? ""} className={input} />
        </div>
      </div>

      <div>
        <label className={label}>Description</label>
        <textarea name="description" rows={4} defaultValue={book.description ?? ""} className={input} />
      </div>

      <div className="w-32">
        <label className={label}>Total copies *</label>
        <input name="total_copies" type="number" min="1" defaultValue={book.total_copies} className={input} required />
      </div>

      {state && !state.ok && <p className="text-sm font-semibold text-red-600">{state.message}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-6 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}