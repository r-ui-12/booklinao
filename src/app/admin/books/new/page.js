"use client";

import { useActionState, useEffect, useState } from "react";
import { addBook } from "./actions";
import SectionPicker from "../SectionPicker";

const empty = {
  isbn: "", title: "", author: "", publisher: "", publication_year: "",
  genre: "", description: "", accession_number: "", total_copies: "1",
  date_received: "", call_class: "", edition: "", volumes: "", pages: "",
  source_of_fund: "", cost_price: "", remarks: "",
  sections: ["General circulation"],
};

const input =
  "w-full rounded border border-gray-300 px-3 py-2 text-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400";
const label = "block text-sm font-semibold mb-1";

export default function AddBookPage() {
  const [form, setForm] = useState(empty);
  const [lookupMsg, setLookupMsg] = useState("");
  const [looking, setLooking] = useState(false);
  const [state, formAction, pending] = useActionState(addBook, null);

  useEffect(() => {
    if (state?.ok) {
      setForm(empty);
      setLookupMsg("");
    }
  }, [state]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function lookup() {
    setLookupMsg("");
    const isbn = form.isbn.replace(/[^0-9Xx]/g, "");
    if (!isbn) {
      setLookupMsg("Enter an ISBN first.");
      return;
    }
    setLooking(true);
    try {
      const res = await fetch(`/api/isbn/${isbn}`);
      const data = await res.json();
      if (!res.ok) {
        setLookupMsg(data.error || "Lookup failed. Enter the details manually.");
        return;
      }
      setForm((f) => ({
        ...f,
        isbn: data.isbn,
        title: data.title || f.title,
        author: data.author || f.author,
        publisher: data.publisher || f.publisher,
        publication_year: data.year ? String(data.year) : f.publication_year,
        genre: f.genre || data.subjects?.[0] || "",
        description: data.description || f.description,
      }));
      setLookupMsg("Details filled in. Please check them before saving.");
    } catch {
      setLookupMsg("Could not reach the lookup service. Enter the details manually.");
    } finally {
      setLooking(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-bold mb-1">Add a Book</h1>
      <p className="text-sm text-gray-500 mb-6">
        Type an ISBN and press Look up to auto-fill, or enter everything by hand.
      </p>

      <form action={formAction} className="space-y-4">
        <div>
          <label className={label}>ISBN</label>
          <div className="flex gap-2">
            <input
              name="isbn"
              value={form.isbn}
              onChange={set("isbn")}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  lookup();
                }
              }}
              placeholder="e.g. 9780140449136"
              className={input}
            />
            <button
              type="button"
              onClick={lookup}
              disabled={looking}
              className="shrink-0 rounded bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {looking ? "Looking up…" : "Look up"}
            </button>
          </div>
          {lookupMsg && <p className="mt-1 text-xs text-gray-600">{lookupMsg}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Accession number</label>
            <input name="accession_number" value={form.accession_number} onChange={set("accession_number")} className={input} />
          </div>
          <div>
            <label className={label}>Date received</label>
            <input name="date_received" type="date" value={form.date_received} onChange={set("date_received")} className={input} />
          </div>
        </div>

        <div>
          <label className={label}>Title *</label>
          <input name="title" value={form.title} onChange={set("title")} className={input} required />
        </div>
        <div>
          <label className={label}>Author *</label>
          <input name="author" value={form.author} onChange={set("author")} className={input} required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Class</label>
            <input name="call_class" value={form.call_class} onChange={set("call_class")} className={input} />
          </div>
          <div>
            <label className={label}>Genre</label>
            <input name="genre" value={form.genre} onChange={set("genre")} className={input} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={label}>Edition</label>
            <input name="edition" value={form.edition} onChange={set("edition")} className={input} />
          </div>
          <div>
            <label className={label}>Volumes</label>
            <input name="volumes" type="number" min="1" value={form.volumes} onChange={set("volumes")} className={input} />
          </div>
          <div>
            <label className={label}>Pages</label>
            <input name="pages" type="number" min="1" value={form.pages} onChange={set("pages")} className={input} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Publisher</label>
            <input name="publisher" value={form.publisher} onChange={set("publisher")} className={input} />
          </div>
          <div>
            <label className={label}>Year</label>
            <input name="publication_year" type="number" value={form.publication_year} onChange={set("publication_year")} className={input} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Source of fund</label>
            <input name="source_of_fund" value={form.source_of_fund} onChange={set("source_of_fund")} placeholder="e.g. PPL" className={input} />
          </div>
          <div>
            <label className={label}>Cost price</label>
            <input name="cost_price" value={form.cost_price} onChange={set("cost_price")} placeholder="e.g. 250.00 or N/P" className={input} />
          </div>
        </div>

        <div>
          <label className={label}>Sections (tick all that apply)</label>
          <SectionPicker value={form.sections} onChange={(v) => setForm((f) => ({ ...f, sections: v }))} />
        </div>

        <div>
          <label className={label}>Description</label>
          <textarea name="description" rows={4} value={form.description} onChange={set("description")} className={input} />
        </div>

        <div>
          <label className={label}>Remarks</label>
          <textarea name="remarks" rows={2} value={form.remarks} onChange={set("remarks")} className={input} />
        </div>

        <div className="w-32">
          <label className={label}>Copies *</label>
          <input name="total_copies" type="number" min="1" value={form.total_copies} onChange={set("total_copies")} className={input} required />
        </div>

        {state && (
          <p className={`text-sm font-semibold ${state.ok ? "text-green-600" : "text-red-600"}`}>
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded bg-black px-6 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save book"}
        </button>
      </form>
    </main>
  );
}