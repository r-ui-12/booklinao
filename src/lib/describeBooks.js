const PRIMARY = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const FALLBACKS = (process.env.GEMINI_FALLBACK_MODELS || "gemini-flash-latest,gemini-3.5-flash")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const PROMPT = `You write short catalog descriptions for a Philippine municipal public library.
For each book below, write a neutral description of 2 to 3 sentences (at most 60 words).
- If you know the specific book, describe it.
- If you do not know the specific book but it clearly belongs to a known series, or the author is well known for a particular kind of book, write a GENERAL description of that series or the author's usual genre, with no specific plot details, characters or events. Example: "A title in R. L. Stine's Goosebumps series of spooky stories for young readers."
- If the title clearly states a general subject (a textbook, dictionary, cookbook, atlas), describe that subject and its intended audience in general terms.
- The titles were read from a handwritten register and may contain small spelling mistakes. If you can tell which book was meant, use it.
- Otherwise return an empty string. Never invent plot points, characters, awards or facts. Do not mention being an AI. Write in English.
Return only a JSON array of objects: {"n": number, "description": string}, one per book, using the n given.
Books:
`;

export async function describeBooks(books) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("AI is not set up (missing GEMINI_API_KEY).");

  const list = books.map((b, i) => ({
    n: i + 1,
    title: b.title,
    author: b.author,
    publisher: b.publisher || undefined,
    year: b.publication_year || undefined,
    class: b.call_class || undefined,
    genre: b.genre || undefined,
  }));

  const body = JSON.stringify({
    contents: [{ parts: [{ text: PROMPT + JSON.stringify(list) }] }],
    generationConfig: {
      temperature: 0,
      responseMimeType: "application/json",
      responseSchema: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: { n: { type: "NUMBER" }, description: { type: "STRING" } },
          required: ["n", "description"],
        },
      },
    },
  });

  const deadline = Date.now() + 40000;
  let last = "";
  for (const model of [PRIMARY, ...FALLBACKS.filter((m) => m !== PRIMARY)]) {
    const left = deadline - Date.now();
    if (left < 5000) break;
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body,
        signal: AbortSignal.timeout(Math.min(25000, left)),
      });
      if (!res.ok) {
        last = `${model} returned ${res.status}`;
        continue;
      }
      const json = await res.json();
      const raw = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
      const arr = JSON.parse(raw);
      const out = new Map();
      for (const r of Array.isArray(arr) ? arr : []) {
        const book = books[Number(r.n) - 1];
        if (book) out.set(book.book_id, String(r.description ?? "").trim().slice(0, 600));
      }
      return out;
    } catch (e) {
      last = `${model}: ${e?.message ?? e}`;
    }
  }
  throw new Error(`AI is busy right now (${last}). Try again in a minute.`);
}