import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const s = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

console.log("Project:", new URL(url).host);

const { count: total } = await s.from("books").select("book_id", { count: "exact", head: true });
const { count: withVec } = await s
  .from("books")
  .select("book_id", { count: "exact", head: true })
  .not("search_embedding", "is", null);
console.log(`Books: ${total}, with vectors: ${withVec}`);

const { data } = await s.from("books").select("title, author").order("title");
console.log((data ?? []).map((b) => `- ${b.title} (${b.author})`).join("\n"));