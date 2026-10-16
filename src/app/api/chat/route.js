import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { getPatronSession } from "@/lib/patronSession";
import { answer } from "@/lib/chatbot";

export const dynamic = "force-dynamic";

export async function POST(req) {
  let message = "";
  try {
    ({ message } = await req.json());
  } catch {}
  message = String(message ?? "").trim().slice(0, 300);

  if (!message) {
    return NextResponse.json({ text: "Type a question and I'll do my best to help.", books: [] });
  }

  try {
    const session = await getPatronSession();
    return NextResponse.json(await answer(supabaseServer(), message, session));
  } catch (e) {
    console.error("Chat error:", e?.message ?? e);
    return NextResponse.json({ text: "Sorry, something went wrong. Please try again.", books: [] });
  }
}