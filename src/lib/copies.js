// Adjusts books.available_copies by `delta` (-1 to take a copy, +1 to return one).
// Returns { ok: true, available } on success, or { ok: false, message } on failure.
export async function changeCopies(supabase, bookId, delta) {
  // Retry a few times in case two patrons hit the same book at the same moment.
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: book, error: readError } = await supabase
      .from("books")
      .select("available_copies, total_copies")
      .eq("book_id", bookId)
      .maybeSingle();

    if (readError || !book) {
      return { ok: false, message: "Book not found." };
    }

    const next = book.available_copies + delta;
    if (next < 0) {
      return { ok: false, message: "No copies available." };
    }
    if (next > book.total_copies) {
      return { ok: false, message: "Available copies cannot exceed total copies." };
    }

    // Only update if the value hasn't changed since we read it.
    const { data: updated, error: writeError } = await supabase
      .from("books")
      .update({ available_copies: next })
      .eq("book_id", bookId)
      .eq("available_copies", book.available_copies)
      .select("available_copies");

    if (writeError) {
      return { ok: false, message: writeError.message };
    }
    if (updated?.length) {
      return { ok: true, available: updated[0].available_copies };
    }
    // Zero rows updated means someone else changed it first, so loop and re-read.
  }

  return { ok: false, message: "Could not update copies. Please try again." };
}