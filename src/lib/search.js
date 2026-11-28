const SELECT = "book_id, title, author, genre, available_copies, total_copies";
const MIN_SIMILARITY = 0.2;
const LIMIT = 48;
const MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
const STOP = new Set([
  "about", "novel", "story", "stories", "book", "books", "with", "that", "this", "from", "into",
  "what", "when", "where", "which", "their", "there", "have", "looking", "read", "reading",
  "something", "someone", "like", "want", "need", "the", "and", "for", "are", "you", "who",
  "how", "why", "not", "can", "has", "was", "but", "any", "all", "its", "our", "one",
]);

const g = globalThis;
g.__blExpand ??= { cache: new Map(), stamps: [] };
const ex = g.__blExpand;

const wordsOf = (s) =>
  [...new Set(String(s).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !STOP.has(w)))];

async function expandQuery(term) {
  const key = process.env.GROQ_API_KEY;
  const q = term.trim().toLowerCase();
  if (!key || q.length < 3 || q.length > 80) return [];
  if (ex.cache.has(q)) return ex.cache.get(q);

  const now = Date.now();
  ex.stamps = ex.stamps.filter((t) => now - t < 60000);
  if (ex.stamps.length >= 20) return [];
  ex.stamps.push(now);

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0,
        max_tokens: 600,
        ...(MODEL.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
        messages: [
          {
            role: "system",
            content:
              "You help search a library catalog. For the search request, list up to 8 synonyms and closely related themes a book description might use. Reply with only a JSON array of lowercase single words.",
          },
          { role: "user", content: q },
        ],
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    const text = (await res.json()).choices?.[0]?.message?.content ?? "";
    const arr = JSON.parse(text.match(/\[[\s\S]*\]/)?.[0] ?? "[]");
    const out = wordsOf(Array.isArray(arr) ? arr.join(" ") : "").slice(0, 10);
    if (ex.cache.size > 300) ex.cache.clear();
    ex.cache.set(q, out);
    return out;
  } catch {
    return [];
  }
}
async function aiPick(supabase, term, ranked) {
  const key = process.env.GROQ_API_KEY;
  const q = term.trim().toLowerCase();
  if (!key || q.length < 3 || q.length > 120) return [];

  const ck = "pick:" + q;
  if (ex.cache.has(ck)) return ex.cache.get(ck);

  const now = Date.now();
  ex.stamps = ex.stamps.filter((t) => now - t < 60000);
  if (ex.stamps.length >= 20) return [];
  ex.stamps.push(now);

  const cols = "book_id, title, author, genre, description";
  let pool = [];
  const { data: all } = await supabase.from("books").select(cols).order("title").limit(61).is("archived_at", null);
  if ((all?.length ?? 0) <= 60) {
    pool = all ?? [];
  } else {
    const ids = ranked.slice(0, 40).map((b) => b.book_id);
    if (!ids.length) return [];
    const { data } = await supabase.from("books").select(cols).in("book_id", ids).is("archived_at", null);
    pool = data ?? [];
  }
  if (!pool.length) return [];

  try {
    const list = pool
      .map((b, i) => `${i + 1}. "${b.title}" by ${b.author}${b.genre ? ` (${b.genre})` : ""}. ${(b.description ?? "").slice(0, 120)}`)
      .join("\n");
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0,
        max_tokens: 800,
        ...(MODEL.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
        messages: [
          {
            role: "system",
            content:
              "You are a library catalog search engine. Given a search request and a numbered list of books, return a JSON array of the numbers of the books that match the request by meaning, theme, or subject, best match first, at most 12. Use what you know about well-known books too. If none match, return []. Reply with only the JSON array.",
          },
          { role: "user", content: `Request: ${q}\n\nBooks:\n${list}` },
        ],
      }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const text = (await res.json()).choices?.[0]?.message?.content ?? "";
    const nums = JSON.parse(text.match(/\[[\s\S]*\]/)?.[0] ?? "[]");
    const ids = (Array.isArray(nums) ? nums : [])
      .map((n) => pool[Number(n) - 1]?.book_id)
      .filter(Boolean);
    if (ex.cache.size > 300) ex.cache.clear();
    ex.cache.set(ck, ids);
    return ids;
  } catch {
    return [];
  }
}
export async function searchBooks(supabase, term) {
  const t0 = Date.now();
  const like = term.replace(/[,()%*]/g, " ").trim();
  const core = wordsOf(like).slice(0, 6);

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

  const extra = (await expandQuery(like)).filter((w) => !core.includes(w)).slice(0, 8);
  const all = [...core, ...extra];

  const phraseQ = supabase
    .from("books")
    .select(SELECT)
    .or(`title.ilike.%${like}%,author.ilike.%${like}%,genre.ilike.%${like}%,isbn.ilike.%${like}%`)
    .limit(LIMIT);

  const wordQ = all.length
    ? supabase
        .from("books")
        .select(`${SELECT}, description`)
        .or(all.flatMap((w) => [`title.ilike.%${w}%`, `genre.ilike.%${w}%`, `description.ilike.%${w}%`]).join(","))
        .limit(150)
    : Promise.resolve({ data: [] });

  const [phrase, wordRows, sim] = await Promise.all([phraseQ, wordQ, semantic]);

  const map = new Map();
  const entry = (b) => {
    if (!map.has(b.book_id)) map.set(b.book_id, { ...b, sim: 0, coreHits: 0, extraHits: 0, phrase: false });
    return map.get(b.book_id);
  };

  for (const b of phrase.data ?? []) entry(b).phrase = true;
  for (const b of wordRows.data ?? []) {
    const text = `${b.title} ${b.genre ?? ""} ${b.description ?? ""}`.toLowerCase();
    const e = entry(b);
    e.coreHits = core.filter((w) => text.includes(w)).length;
    e.extraHits = extra.filter((w) => text.includes(w)).length;
  }
  for (const b of sim ?? []) entry(b).sim = b.similarity;
    const { data: arch } = await supabase.from("books").select("book_id").not("archived_at", "is", null);
  for (const a of arch ?? []) map.delete(a.book_id);

  const need = Math.min(2, core.length);

  const items = [...map.values()]
    .filter((r) => r.phrase || r.sim >= MIN_SIMILARITY || (need > 0 && r.coreHits >= need) || r.extraHits >= 1)
    .map((r) => ({
      ...r,
      score: (r.phrase ? 1 : 0) + r.sim + 0.12 * Math.min(r.coreHits, 4) + 0.05 * Math.min(r.extraHits, 4),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, LIMIT)
    .map(({ score, sim: _s, coreHits: _c, extraHits: _e, phrase: isPhrase, description: _d, similarity: _x, ...b }) => ({
      ...b,
      via: isPhrase ? "keyword" : "meaning",
    }));

    const picked = await aiPick(supabase, term, items);
  console.log(`[search] "${term}" took ${Date.now() - t0}ms (semantic ${sim ? "on" : "OFF"}, +${extra.length} related, ai ${picked.length})`);

  if (picked.length) {
    const byId = new Map(items.map((b) => [b.book_id, b]));
    const missing = picked.filter((id) => !byId.has(id));
    if (missing.length) {
      const { data } = await supabase.from("books").select(SELECT).in("book_id", missing).is("archived_at", null);
      for (const b of data ?? []) byId.set(b.book_id, b);
    }
    const first = picked.map((id) => byId.get(id)).filter(Boolean).map((b) => ({ ...b, via: "meaning" }));
    const rest = items.filter((b) => !picked.includes(b.book_id));
    return { items: [...first, ...rest].slice(0, LIMIT), mode: "meaning" };
  }
  return { items, mode: sim || extra.length ? "meaning" : "keyword" };
}