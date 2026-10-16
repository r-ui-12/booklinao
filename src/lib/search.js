const SELECT = "book_id, title, author, genre, available_copies, total_copies";
const MIN_SIMILARITY = 0.2; // lower (e.g. 0.15) to see more results
const LIMIT = 48;
const withTimeout = (p, ms) =>
Promise.race([p, new Promise((resolve) => setTimeout(() => resolve(null), ms))]);
const STOP = new Set([
  "about", "novel", "story", "stories", "book", "books", "with", "that", "this", "from", "into",
  "what", "when", "where", "which", "their", "there", "have", "looking", "read", "reading",
  "something", "someone", "like", "want", "need",
]);

export async function searchBooks(supabase, term) {
  const t0 = Date.now();
  const like = term.replace(/[,()%*]/g, " ").trim();
  const words = [
    ...new Set(like.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP.has(w))),
  ].slice(0, 6);

  const phraseQ = supabase
    .from("books")
    .select(SELECT)
    .or(`title.ilike.%${like}%,author.ilike.%${like}%,genre.ilike.%${like}%,isbn.ilike.%${like}%`)
    .limit(LIMIT);

  const wordQ = words.length
    ? supabase
        .from("books")
        .select(`${SELECT}, description`)
        .or(words.flatMap((w) => [`title.ilike.%${w}%`, `genre.ilike.%${w}%`, `description.ilike.%${w}%`]).join(","))
        .limit(100)
    : Promise.resolve({ data: [] });

  const semantic = (async () => {
    try {
      const { embedText } = await import("./embeddings.mjs");
      const vec = await embedText(term);
      const { data, error } = await supabase.rpc("match_books", { query_embedding: vec, match_count: LIMIT });
      if (error) throw error;
      return data ?? [];
    } catch (e) {
      console.error("Semantic search unavailable:", e?.message ?? e);
      return null;
    }
  })();

  const [phrase, wordRows, sim] = await Promise.all([phraseQ, wordQ, withTimeout(semantic, 8000)]);

  const map = new Map();
  const entry = (b) => {
    if (!map.has(b.book_id)) map.set(b.book_id, { ...b, sim: 0, hits: 0, phrase: false });
    return map.get(b.book_id);
  };

  for (const b of phrase.data ?? []) entry(b).phrase = true;
  for (const b of wordRows.data ?? []) {
    const text = `${b.title} ${b.genre ?? ""} ${b.description ?? ""}`.toLowerCase();
    const hits = words.filter((w) => text.includes(w)).length;
    if (hits) entry(b).hits = hits;
  }
  for (const b of sim ?? []) entry(b).sim = b.similarity;

  const needed = Math.min(2, words.length);

  const items = [...map.values()]
    .filter((r) => r.phrase || r.sim >= MIN_SIMILARITY || (needed > 0 && r.hits >= needed))
    .map((r) => ({ ...r, score: (r.phrase ? 1 : 0) + r.sim + 0.08 * Math.min(r.hits, 4) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, LIMIT)
    .map(({ score, sim: s, hits: _h, phrase: isPhrase, description: _d, similarity: _x, ...b }) => ({
      ...b,
      via: !isPhrase && s >= MIN_SIMILARITY ? "meaning" : "keyword",
    }));

  console.log(`[search] "${term}" took ${Date.now() - t0}ms (semantic ${sim ? "on" : "OFF"})`);
  return { items, mode: sim ? "meaning" : "keyword" };
}