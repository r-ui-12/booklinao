export async function indexMissing(supabase, limit = 5) {
  try {
    const { embedText, bookText } = await import("./embeddings.mjs");

    const { data } = await supabase
      .from("books")
      .select("book_id, title, author, genre, description, publisher")
      .is("search_embedding", null)
      .limit(limit);

    for (const b of data ?? []) {
      const vec = await embedText(bookText(b));
      await supabase.from("books").update({ search_embedding: vec }).eq("book_id", b.book_id);
    }
  } catch (e) {
    console.error("Indexing skipped:", e?.message ?? e);
  }
}