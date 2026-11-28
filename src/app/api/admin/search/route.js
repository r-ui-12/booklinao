import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSession } from "@/lib/session";
import { cleanIsbn } from "@/lib/isbn";
import { todayManila } from "@/lib/dates";
import { expireStaleHolds, parseStamp, HOLD_DAYS } from "@/lib/reservations";

export const dynamic = "force-dynamic";

const clean = (s) => s.replace(/[,()%*]/g, " ").trim();

export async function GET(req) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const q = clean(searchParams.get("q") ?? "");
  const supabase = supabaseServer();

  if (type === "patron") {
    if (q.length < 2) return NextResponse.json({ items: [] });
    const { data } = await supabase
      .from("patrons")
      .select("patron_id, full_name, digital_card_number, contact_number, status")
      .or(`full_name.ilike.%${q}%,digital_card_number.ilike.%${q}%,contact_number.ilike.%${q}%`)
      .order("full_name", { ascending: true })
      .limit(8);

    return NextResponse.json({
      items: (data ?? []).map((p) => ({
        id: p.patron_id,
        title: p.full_name,
        sub: `${p.digital_card_number} · ${p.contact_number}${p.status !== "Active" ? ` · ${p.status}` : ""}`,
      })),
    });
  }

  if (type === "book") {
    if (q.length < 2) return NextResponse.json({ items: [] });
    const isbn = cleanIsbn(q);
    const filters = [`title.ilike.%${q}%`, `author.ilike.%${q}%`, `accession_number.ilike.%${q}%`];
    if (isbn.length >= 4) filters.push(`isbn.ilike.%${isbn}%`);

    const { data } = await supabase
      .from("books")
      .select("book_id, title, author, accession_number, available_copies, total_copies")
      .is("archived_at", null)
      .or(filters.join(","))
      .order("title", { ascending: true })
      .limit(8);

    return NextResponse.json({
      items: (data ?? []).map((b) => ({
        id: b.book_id,
        title: b.title,
        sub: `${b.author}${b.accession_number ? ` · #${b.accession_number}` : ""} · ${b.available_copies}/${b.total_copies} available`,
      })),
    });
  }

  if (type === "summary") {
    const id = searchParams.get("id");
    await expireStaleHolds(supabase);

    const { data: p, error } = await supabase
      .from("patrons")
      .select("patron_id, full_name, digital_card_number, contact_number, status")
      .eq("patron_id", id)
      .maybeSingle();
    if (error || !p) {
      return NextResponse.json({ error: "Patron not found" }, { status: 404 });
    }

    const [{ data: loans }, { data: reservations }] = await Promise.all([
      supabase
        .from("loans")
        .select("loan_id, book_id, due_date")
        .eq("patron_id", id)
        .is("return_date", null)
        .order("due_date", { ascending: true }),
      supabase
        .from("reservations")
        .select("reservation_id, book_id, status, queue_position, notified_date")
        .eq("patron_id", id)
        .in("status", ["Waiting", "Ready"])
        .order("reservation_date", { ascending: true }),
    ]);

    const bookIds = [
      ...new Set([...(loans ?? []).map((l) => l.book_id), ...(reservations ?? []).map((r) => r.book_id)]),
    ];
    const { data: books } = bookIds.length
      ? await supabase.from("books").select("book_id, title, accession_number").in("book_id", bookIds)
      : { data: [] };
    const bookMap = Object.fromEntries((books ?? []).map((b) => [b.book_id, b]));

    const today = todayManila();
    const fmt = (d) => d.toLocaleDateString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium" });

    return NextResponse.json({
      patron: {
        id: p.patron_id,
        name: p.full_name,
        card: p.digital_card_number,
        mobile: p.contact_number,
        status: p.status,
      },
      loans: (loans ?? []).map((l) => ({
        loan_id: l.loan_id,
        title: bookMap[l.book_id]?.title ?? "Unknown book",
        due_date: l.due_date,
        overdue: l.due_date < today,
      })),
      holds: (reservations ?? [])
        .filter((r) => r.status === "Ready")
        .map((r) => ({
          reservation_id: r.reservation_id,
          book_id: r.book_id,
          title: bookMap[r.book_id]?.title ?? "Unknown book",
          accession: bookMap[r.book_id]?.accession_number ?? "",
          holdUntil: r.notified_date
            ? fmt(new Date(parseStamp(r.notified_date).getTime() + HOLD_DAYS * 86400000))
            : "",
        })),
      waiting: (reservations ?? [])
        .filter((r) => r.status === "Waiting")
        .map((r) => ({
          reservation_id: r.reservation_id,
          title: bookMap[r.book_id]?.title ?? "Unknown book",
          position: r.queue_position,
        })),
    });
  }

  return NextResponse.json({ error: "Unknown request" }, { status: 400 });
}