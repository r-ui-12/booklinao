

const SELECT = "book_id, title, author, genre, available_copies, total_copies";
const MIN_SIMILARITY = 0.25; // lower it (e.g. 0.15) if searches return too little
const LIMIT = 48;

export async function searchBooks(supabase, term) {
  const like = term.replace(/[,()%*]/g, " ").trim();

  const { data: keyword } = await supabase
    .from("books")
    .select(SELECT)
    .or(`title.ilike.%${like}%,author.ilike.%${like}%,genre.ilike.%${like}%,isbn.ilike.%${like}%`)
    .order("title", { ascending: true })
    .limit(LIMIT);

  const items = (keyword ?? []).map((b) => ({ ...b, via: "keyword" }));
  const seen = new Set(items.map((b) => b.book_id));
  let mode = "keyword";

  try {
    const { embedText } = await import("./embeddings.mjs");
    const vec = await embedText(term);
    const { data: similar, error } = await supabase.rpc("match_books", {
      query_embedding: vec,
      match_count: LIMIT,
    });
    if (error) throw error;

    mode = "meaning";
    for (const b of similar ?? []) {
      if (b.similarity >= MIN_SIMILARITY && !seen.has(b.book_id)) {
        items.push({ ...b, via: "meaning" });
        seen.add(b.book_id);
      }
    }
  } catch (e) {
    console.error("Semantic search unavailable:", e?.message ?? e);
  }

  return { items: items.slice(0, LIMIT), mode };
}