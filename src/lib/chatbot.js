import { LIBRARY } from "./library";
import { HOLD_DAYS, parseStamp } from "./reservations";
import { searchBooks } from "./search";

import { POLICY } from "./policy";

const real = (s) => s && !String(s).startsWith("REPLACE");
const reply = (text, books = []) => ({ text, books });

const BOOKISH =
  /\b(about(?! (your|the library|opening|hours|how|when|where|what))|novel|story|stories|recommend|suggest|similar to|written by|looking for a)\b/;

const INTENTS = [
  ["greeting", /^(hi|hello|hey|good (morning|afternoon|evening)|kumusta|magandang)\b/],
  ["thanks", /\b(thanks|thank you|salamat)\b/],
  ["my_reservations", /\bmy (reservations?|holds?|queue|waiting)\b|\bam i in (line|the queue)\b/],
  ["my_loans", /\bmy (loans?|borrowed|borrowings|due dates?)\b|\b(what|which) books? (do|did|have) i (have|borrow)|\bwhen (is|are) my\b.*\bdue\b|\bwhat did i borrow\b/],
  ["password", /\b(forgot|forget|reset|change|lost)\b.*\bpassword\b|\bcan'?t (sign|log) ?in\b/],
  ["card", /\b(library card|get a card|register|sign ?up|membership|become a member|join|create (an )?account|how (do|can) i (get|apply))\b/],
  ["hours", /\b(hours?|opening|open|closing|close|schedule|what time|oras)\b/],
  ["location", /\b(address|located|location|directions?|map|where is the library|how do i get there|saan)\b/],
  ["contact", /\b(phone|call|contact|email|e-mail|telephone)\b/],
  ["borrow_rules", /\b(how long|loan period|how many books|borrow(ing)? (limit|rules?|policy)|renew|due date)\b/],
  ["reserve_rules", /\b(reserve|reservation|waiting list|queue)\b/],
  ["overdue", /\b(overdue|late|fine|penalty|penalties)\b/],
  ["donate", /\bdonat/],
];

const FAQ_ONLY = new Set([
  "hours", "location", "contact", "card", "borrow_rules", "reserve_rules", "overdue", "donate",
]);

function detectIntent(q) {
  for (const [name, re] of INTENTS) {
    if (re.test(q)) {
      if (FAQ_ONLY.has(name) && BOOKISH.test(q)) continue;
      return name;
    }
  }
  return null;
}

async function titlesFor(supabase, ids) {
  if (!ids.length) return {};
  const { data } = await supabase.from("books").select("book_id, title").in("book_id", ids);
  return Object.fromEntries((data ?? []).map((b) => [b.book_id, b.title]));
}

async function respond(intent, supabase, session) {
  switch (intent) {
    case "greeting":
      return reply(
        "Hello! I can help you find a book, or answer questions about our hours, location, library cards, borrowing, and reservations. What would you like to know?"
      );
    case "thanks":
      return reply("You're welcome! Let me know if you need anything else.");

    case "hours":
      return reply(
        `We're open:\n${LIBRARY.hours.map((h) => `• ${h.day}: ${h.time}`).join("\n")}`
      );

    case "location":
      return reply(`We're at ${LIBRARY.address}.\nDirections: ${LIBRARY.mapsUrl}`);

    case "contact": {
      const lines = [];
      if (real(LIBRARY.phone)) lines.push(`Phone: ${LIBRARY.phone}`);
      if (real(LIBRARY.email)) lines.push(`Email: ${LIBRARY.email}`);
      return reply(
        lines.length
          ? lines.join("\n")
          : "Please ask at the library's front desk. Our contact details are being updated."
      );
    }

    case "card":
      return reply(
        "Register online at Get a library card and confirm your email. You can reserve one book right away. To borrow, bring a valid ID to the library desk so the librarian can verify it. You will leave the ID at the desk while you have the book."
      );

    case "borrow_rules":
      return reply(
        `You can borrow up to ${POLICY.MAX_ACTIVE_LOANS} books at a time for ${POLICY.LOAN_DAYS} days. Loans can be renewed, up to ${POLICY.MAX_LOAN_DAYS} days in total. Please leave a valid ID at the front desk while you have the books.`
      );

    case "reserve_rules":
      return reply(
        `Sign in with your library card, open a book's page, and press Reserve (or Join the waiting list if every copy is out). A free copy is held for you for 24 hours, so pick it up within a day or the hold expires. If none is free, you join a queue and the page shows an estimated date. You can have up to ${POLICY.MAX_ACTIVE_RESERVATIONS} reservations and cancel any time from My Account. You pick the book up at the library with your ID.`
      );

    case "overdue":
      return reply(
        "The library charges no fines. But if a book is returned late, your account goes on a 1-month probation, and you can borrow only 1 book at a time. Three on-time returns in a row end the probation and bring your limit back to 3 books. Reminders are sent before and after the due date."
      );

    case "password":
      return reply(
        "Please ask the librarian at the front desk to reset your password. They'll give you a temporary one, and you'll choose a new password when you sign in."
      );

    case "donate":
      return reply(
        "Thank you for thinking of us! Please bring donated books to the front desk during opening hours and staff will let you know what the library can accept."
      );

    case "my_loans": {
      if (!session) return reply("Please sign in with your library card (Sign in, top right) to see your loans.");
      const { data: loans } = await supabase
        .from("loans")
        .select("book_id, due_date")
        .eq("patron_id", session.patronId)
        .is("return_date", null)
        .order("due_date", { ascending: true });
      if (!loans?.length) return reply("You don't have any books checked out right now.");
      const titles = await titlesFor(supabase, loans.map((l) => l.book_id));
      return reply(
        `You have ${loans.length} book${loans.length === 1 ? "" : "s"} borrowed:\n` +
          loans.map((l) => `• ${titles[l.book_id] ?? "Unknown book"}, due ${l.due_date}`).join("\n")
      );
    }

    case "my_reservations": {
      if (!session) return reply("Please sign in with your library card (Sign in, top right) to see your reservations.");
      const { data: rows } = await supabase
        .from("reservations")
        .select("book_id, status, queue_position, notified_date")
        .eq("patron_id", session.patronId)
        .in("status", ["Waiting", "Ready"])
        .order("reservation_date", { ascending: true });
      if (!rows?.length) return reply("You have no active reservations.");
      const titles = await titlesFor(supabase, rows.map((r) => r.book_id));
      const fmt = (d) => d.toLocaleDateString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium" });
      return reply(
        "Your reservations:\n" +
          rows
            .map((r) => {
              const t = titles[r.book_id] ?? "Unknown book";
              if (r.status === "Ready") {
                const until = r.notified_date
                  ? fmt(new Date(parseStamp(r.notified_date).getTime() + HOLD_DAYS * 86400000))
                  : "";
                return `• ${t}: ready for pickup${until ? ` until ${until}` : ""}`;
              }
              return `• ${t}: number ${r.queue_position} in line`;
            })
            .join("\n")
      );
    }
  }
  return null;
}

export async function answer(supabase, message, session) {
  const q = message.toLowerCase().replace(/\s+/g, " ").trim();

  const intent = detectIntent(q);
  if (intent) {
    const r = await respond(intent, supabase, session);
    if (r) return r;
  }

  const { items } = await searchBooks(supabase, message);
  const top = items.slice(0, 4).map((b) => ({
    id: b.book_id,
    title: b.title,
    author: b.author,
    available: b.available_copies > 0,
  }));

  if (top.length === 0) {
    return reply(
      "I couldn't find a matching book, and I can only help with library questions: finding books, hours, location, library cards, borrowing, and reservations. Try describing the topic in different words."
    );
  }
  return reply(
    top.length === 1 ? "I found one book that may match:" : "These books may match what you're looking for:",
    top
  );
}