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

const PROMPT = `This is a photo of a page from a library accession register (a handwritten or printed ledger of books). Each row is one book.
The columns are: Number (accession number), Date Received, Class, Author, Title of Book, Edition, Volumes, Pages, Source of Fund, Cost Price, Publisher, Year, Remarks.
Extract every row as an object with: accession, date_received, call_class, author, title, edition, volumes, pages, source_of_fund, cost_price, publisher, year, remarks.
Rules:
- Read exactly what is written. Do not guess or invent. If a field is empty or unreadable, use an empty string.
- date_received must be written as YYYY-MM-DD. If the register shows a ditto mark (-do-, do, or ditto), use the date from the row above. If the year of the date is missing, leave it empty.
- cost_price: copy as written, for example 250.00 or N/P.
- volumes and pages: digits only.
- year is the publication year (4 digits), not the date received.
- Keep the order of the rows as they appear. Ignore headings, page numbers and stamps.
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
            date_received: { type: "STRING" },
            call_class: { type: "STRING" },
            title: { type: "STRING" },
            author: { type: "STRING" },
            edition: { type: "STRING" },
            volumes: { type: "STRING" },
            pages: { type: "STRING" },
            source_of_fund: { type: "STRING" },
            cost_price: { type: "STRING" },
            publisher: { type: "STRING" },
            year: { type: "STRING" },
            remarks: { type: "STRING" },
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
          date_received: /^\d{4}-\d{2}-\d{2}$/.test(String(r.date_received ?? "").trim()) ? String(r.date_received).trim() : "",
          call_class: clean(r.call_class, 40),
          title: clean(r.title, 300),
          author: clean(r.author, 200),
          edition: clean(r.edition, 60),
          volumes: (String(r.volumes ?? "").match(/\d+/) ?? [""])[0],
          pages: (String(r.pages ?? "").match(/\d+/) ?? [""])[0],
          source_of_fund: clean(r.source_of_fund, 80),
          cost_price: clean(r.cost_price, 40),
          publisher: clean(r.publisher, 200),
          year: (String(r.year ?? "").match(/\b(1[5-9]\d\d|20\d\d)\b/) ?? [""])[0],
          remarks: clean(r.remarks, 300),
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