import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const PROMPT = `This is a photo of a page from a library accession register (a handwritten or printed list of books).
Extract every book entry as an object with: accession (the accession or serial number), title, author, year (publication year or date).
Rules:
- Read exactly what is written. Do not guess or invent. If a field is missing or unreadable, use an empty string.
- Keep the order of the rows as they appear on the page.
- Ignore headings, page numbers, and stamps.
Return only a JSON array.`;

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
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 50000);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: PROMPT }, { inlineData: { mimeType: file.type || "image/jpeg", data } }] }],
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
            ...(MODEL.includes("flash") ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
          },
        }),
        signal: controller.signal,
      }
    );

    if (!res.ok) {
      const detail = (await res.text()).slice(0, 200);
      return NextResponse.json({ error: `AI service error ${res.status}: ${detail}` }, { status: 502 });
    }

    const json = await res.json();
    const raw = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    const parsed = JSON.parse(raw);

    const clean = (v, n) => String(v ?? "").trim().slice(0, n);
    const rows = (Array.isArray(parsed) ? parsed : [])
      .map((r) => ({
        accession: clean(r.accession, 40),
        title: clean(r.title, 300),
        author: clean(r.author, 200),
        year: (String(r.year ?? "").match(/\b(1[5-9]\d\d|20\d\d)\b/) ?? [""])[0],
      }))
      .filter((r) => r.title || r.author)
      .slice(0, 100);

    return NextResponse.json({ rows });
  } catch (e) {
    return NextResponse.json({ error: `Could not read the image: ${e?.message ?? e}` }, { status: 502 });
  } finally {
    clearTimeout(timer);
  }
}