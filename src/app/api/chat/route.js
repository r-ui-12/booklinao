import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { getPatronSession } from "@/lib/patronSession";
import { respond } from "@/lib/assistant";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(req) {
  let body = {};
  try {
    body = await req.json();
  } catch {}

  const message = String(body.message ?? "").trim().slice(0, 300);
  const history = Array.isArray(body.history)
    ? body.history
        .slice(-6)
        .filter((h) => h && (h.role === "user" || h.role === "bot") && typeof h.text === "string")
        .map((h) => ({ role: h.role, text: h.text.slice(0, 400) }))
    : [];

  const mode = body.mode === "guide" ? "guide" : "";

  if (!message) {
    return NextResponse.json({ text: "Type a question and I'll do my best to help.", books: [] });
  } 

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  try {
    const session = await getPatronSession();
    return NextResponse.json(await respond(supabaseServer(), message, session, history, ip, mode));
  } catch (e) {
    console.error("Chat error:", e?.message ?? e);
    return NextResponse.json({ text: "Sorry, something went wrong. Please try again.", books: [] });
  }
}