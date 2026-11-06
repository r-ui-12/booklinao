import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const PRIMARY = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const FALLBACKS = (process.env.GEMINI_FALLBACK_MODELS || "gemini-flash-latest,gemini-3.5-flash")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const RETRYABLE = new Set([429, 500, 502, 503, 504]);

const PROMPT = `This is a photo of a page from a library accession register (a handwritten or printed list of books).
Extract every book entry as an object with: accession (the accession or serial number), title, author, year (publication year or date).
Rules:
- Read exactly what is written. Do not guess or invent. If a field is missing or unreadable, use an empty string.
- Keep the order of the rows as they appear on the page.
- Ignore headings, page numbers, and stamps.
Return only a JSON array.`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function payload(parts, thinking) {
  return {
    contents: [{ parts }],
    generationConfig: {
      temperature: 0,
      responseMimeType: "application/json",
      responseSchema: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            accession: { type: "STRING" },
            title: { type: "STRING" },
            author: { type: "STRING" },
            year: { type: "STRING" },
          },
          required: ["title", "author"],
        },
      },
      ...(thinking ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
    },
  };
}

async function tryModel(model, key, parts, deadline) {
  let thinking = model === PRIMARY && model.includes("flash");
  let last = "";

  for (let attempt = 0; attempt < 3; attempt++) {
    const left = deadline - Date.now();
    if (left < 5000) break;

    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), Math.min(25000, left));
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify(payload(parts, thinking)),
          signal: ctl.signal,
        }
      );

      if (res.ok) {
        const json = await res.json();
        const raw = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
        return { rows: JSON.parse(raw) };
      }

      last = `${model} returned ${res.status}`;
      if (res.status === 400 && thinking) {
        thinking = false;
        continue;
      }
      if (!RETRYABLE.has(res.status)) {
        return { error: `${last}: ${(await res.text()).slice(0, 150)}` };
      }
    } catch (e) {
      last = `${model}: ${e?.name === "AbortError" ? "timed out" : e?.message ?? e}`;
    } finally {
      clearTimeout(timer);
    }
    await sleep(1200 * (attempt + 1));
  }
  return { error: last || `${model} unavailable` };
}

export async function POST(req) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "AI reading is not set up (missing GEMINI_API_KEY)." }, { status: 501 });
  }

  let file = null;
  try {
    file = (await req.formData()).get("image");
  } catch {}
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No image received." }, { status: 400 });
  }
  if (file.size > 4 * 1024 * 1024) {
    return NextResponse.json({ error: "Image is too large (limit 4 MB)." }, { status: 413 });
  }

  const data = Buffer.from(await file.arrayBuffer()).toString("base64");
  const parts = [{ text: PROMPT }, { inlineData: { mimeType: file.type || "image/jpeg", data } }];

  const models = [PRIMARY, ...FALLBACKS.filter((m) => m !== PRIMARY)];
  const deadline = Date.now() + 55000;
  const errors = [];

  for (const model of models) {
    const out = await tryModel(model, key, parts, deadline);
    if (out.rows) {
      const clean = (v, n) => String(v ?? "").trim().slice(0, n);
      const rows = (Array.isArray(out.rows) ? out.rows : [])
        .map((r) => ({
          accession: clean(r.accession, 40),
          title: clean(r.title, 300),
          author: clean(r.author, 200),
          year: (String(r.year ?? "").match(/\b(1[5-9]\d\d|20\d\d)\b/) ?? [""])[0],
        }))
        .filter((r) => r.title || r.author)
        .slice(0, 100);
      return NextResponse.json({ rows });
    }
    errors.push(out.error);
  }

  return NextResponse.json(
    { error: `AI is busy right now. Wait a minute and upload again. (${errors.join("; ")})` },
    { status: 502 }
  );
}