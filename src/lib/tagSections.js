import { cleanSections } from "./sections";

const PRIMARY = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const FALLBACKS = (process.env.GEMINI_FALLBACK_MODELS || "gemini-flash-latest,gemini-3.5-flash")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const PROMPT = `You sort books of a Philippine municipal public library into collection sections.
Allowed sections (use these exact names only):
- General circulation: academic textbooks and references on standard subjects (algebra, history, biology). Use this when nothing else fits.
- Reference: non-circulating volumes such as encyclopedias, dictionaries, atlases, bibliographies.
- Fiction: novels, romance pocketbooks, sci-fi, short story collections.
- Gender and Development: gender equality, Magna Carta of Women, anti-VAWC, women's rights.
- Children / Young Adult: picture books, children's books, young adult books.
- Serials: journals, magazines, newspapers.
- Filipiniana: books written by Filipinos, published in the Philippines, or about the Philippines.
- Thesis and Dissertation: graduate research manuscripts and capstone studies.
- Multimedia: DVDs, audiobooks, maps, globes, posters, toys, board games.
- Special Collection: rare books, donated private collections, archives, materials for PWDs and veterans.
- NLP Electronic Resources: digital access to National Library of the Philippines e-resources.
Rules:
- Give each book 1 to 3 sections. A book can belong to more than one (for example a Filipino novel is Fiction and Filipiniana; a children's picture book by a Filipino author is Children / Young Adult and Filipiniana).
- Use title, author, publisher, class number (Dewey) and description. Do not invent facts. If unsure, use General circulation.
Return only a JSON array of objects: {"n": number, "sections": [section names]}, one per book, using the n given.
Books:
`;

export async function classifyBooks(books) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("AI is not set up (missing GEMINI_API_KEY).");

  const list = books.map((b, i) => ({
    n: i + 1,
    title: b.title,
    author: b.author,
    publisher: b.publisher || undefined,
    class: b.call_class || undefined,
    genre: b.genre || undefined,
    about: (b.description ?? "").slice(0, 150) || undefined,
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
          properties: {
            n: { type: "NUMBER" },
            sections: { type: "ARRAY", items: { type: "STRING" } },
          },
          required: ["n", "sections"],
        },
      },
    },
  });

  const deadline = Date.now() + 45000;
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
        if (book) out.set(book.book_id, cleanSections(r.sections));
      }
      return out;
    } catch (e) {
      last = `${model}: ${e?.message ?? e}`;
    }
  }
  throw new Error(`AI is busy right now (${last}). Try again in a minute.`);
}