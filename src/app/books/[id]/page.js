import Link from "next/link";
import { notFound } from "next/navigation";
import PublicNav from "@/components/PublicNav";
import CancelMyReservation from "@/components/CancelMyReservation";
import ReserveButton from "./ReserveButton";
import { supabaseServer } from "@/lib/supabaseServer";
import { getPatronSession } from "@/lib/patronSession";
import { coverColor, coverGlow } from "@/lib/cover";
import { todayManila } from "@/lib/dates";
import { expireStaleHolds, HOLD_DAYS } from "@/lib/reservations";
import { formatAuthors } from "@/lib/authors";

export const dynamic = "force-dynamic";

export default async function BookDetailPage({ params }) {
  const { id } = await params;
  const supabase = supabaseServer();
  const today = todayManila();

  // Stage 1: everything that doesn't need the book row, all at once.
  const [, session, { data: similarRaw }] = await Promise.all([
    expireStaleHolds(supabase, id),
    getPatronSession(),
    supabase.rpc("similar_books", { src: id, match_count: 4 }),
  ]);
  const simIds = (similarRaw ?? []).map((s) => s.book_id);

  // Stage 2: the rest, all at once.
  const [{ data: book, error }, { data: loans }, { count: waiting }, { data: archRows }, mine] = await Promise.all([
    supabase
      .from("books")
      .select("book_id, isbn, title, author, publisher, publication_year, genre, description, accession_number, total_copies, available_copies, archived_at")
      .eq("book_id", id)
      .maybeSingle(),
    supabase.from("loans").select("due_date").eq("book_id", id).is("return_date", null).order("due_date", { ascending: true }),
    supabase.from("reservations").select("reservation_id", { count: "exact", head: true }).eq("book_id", id).eq("status", "Waiting"),
    simIds.length
      ? supabase.from("books").select("book_id").in("book_id", simIds).not("archived_at", "is", null)
      : Promise.resolve({ data: [] }),
    session
      ? Promise.all([
          supabase.from("reservations").select("reservation_id, status, queue_position").eq("patron_id", session.patronId).eq("book_id", id).in("status", ["Waiting", "Ready"]).limit(1),
          supabase.from("loans").select("loan_id").eq("patron_id", session.patronId).eq("book_id", id).is("return_date", null).limit(1),
        ])
      : Promise.resolve(null),
  ]);

  if (error || !book || book.archived_at) notFound();

  const available = book.available_copies > 0;
  const archSet = new Set((archRows ?? []).map((r) => r.book_id));
  const similar = (similarRaw ?? []).filter((s) => !archSet.has(s.book_id));
  let myReservation = null;
  let haveItBorrowed = false;
  if (mine) {
    myReservation = mine[0].data?.[0] ?? null;
    haveItBorrowed = !!mine[1].data?.length;
  }

  const dueDates = (loans ?? []).map((l) => l.due_date);
  const queueLength = waiting ?? 0;
  const notes = [];

  if (!available) {
    const next = dueDates[0];
    if (!next) {
      notes.push("All copies are reserved or out. Please ask the librarian about timing.");
    } else if (next >= today) {
      notes.push(`Next copy expected back by ${next}.`);
    } else {
      notes.push("The next copy is overdue, so its return date isn't certain. Please ask the librarian.");
    }

    if (queueLength > 0) {
      notes.push(`${queueLength} ${queueLength === 1 ? "person is" : "people are"} waiting in line.`);
    }

    const yours = dueDates[queueLength];
    if (!myReservation && yours && yours >= today) {
      notes.push(`If you reserve now, a copy should be ready around ${yours} (an estimate, not a guarantee).`);
    }
  } else {
    notes.push(`Reserve it and a copy is held for you for ${HOLD_DAYS} days.`);
  }

  const details = [
    ["Genre", book.genre],
    ["Publisher", book.publisher],
    ["Year", book.publication_year],
    ["ISBN", book.isbn],
    ["Accession #", book.accession_number],
  ].filter(([, v]) => v);

  return (
    <div className="bl-page">
      <PublicNav />
      <main className="bl-detail">
        <div style={{ gridColumn: "1 / -1" }}>
          <Link href="/catalog" className="bl-back">← Back to catalog</Link>
        </div>

        <div
          className="bl-detail-cover"
          style={{ background: coverColor(book.title), boxShadow: `0 0 30px ${coverGlow(book.title)}` }}
        >
          {book.title}
        </div>

        <div>
          <h1>{book.title}</h1>
          <p className="bl-by">by {formatAuthors(book.author)}</p>

          <div className="bl-avail">
            <span className={"bl-pill" + (available ? "" : " bl-pill-out")}>
              {available ? "Available" : "Checked out"}
            </span>
            <p>
              {book.available_copies} of {book.total_copies} cop{book.total_copies === 1 ? "y" : "ies"} on the shelf
            </p>
            {notes.map((n) => (
              <p key={n} className="bl-note">{n}</p>
            ))}
          </div>

          {book.description && <p className="bl-desc">{book.description}</p>}

          <dl className="bl-facts">
            {details.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 rounded-lg border border-gray-300 p-4">
            {!session && (
              <p className="text-sm text-gray-700">
                <Link href="/signin" className="font-semibold underline">Sign in</Link> with your library card to reserve this book.
              </p>
            )}

            {session && haveItBorrowed && (
              <p className="text-sm font-semibold text-gray-700">You currently have this book borrowed.</p>
            )}

            {session && !haveItBorrowed && myReservation && (
              <div>
                <p className="mb-2 text-sm font-semibold text-green-700">
                  {myReservation.status === "Ready"
                    ? `A copy is being held for you. Pick it up at the library within ${HOLD_DAYS} days with your ID.`
                    : `You're in line: number ${myReservation.queue_position}.`}
                </p>
                <CancelMyReservation reservationId={myReservation.reservation_id} title={book.title} />
              </div>
            )}

            {session && !haveItBorrowed && !myReservation && (
              <div>
                <p className="text-sm text-gray-700">Reserve this book and pick it up at the library with your ID.</p>
                <ReserveButton bookId={book.book_id} available={available} />
              </div>
            )}
          </div>
        </div>
        {similar?.length > 0 && (
          <div style={{ gridColumn: "1 / -1" }}>
            <h2 className="mb-3 text-lg font-bold text-black">Similar books</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {similar.map((s) => (
                <Link
                  key={s.book_id}
                  href={`/books/${s.book_id}`}
                  className="rounded-2xl border border-gray-200 p-3 hover:shadow-md"
                >
                  <div
                    className="mb-2 flex h-24 items-center justify-center rounded-xl p-2 text-center text-xs font-semibold text-white"
                    style={{ background: coverColor(s.title) }}
                  >
                    {s.title}
                  </div>
                  <p className="text-sm font-semibold text-black">{s.title}</p>
                  <p className="text-xs text-gray-500">{formatAuthors(s.author)}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}