import { createClient } from "@supabase/supabase-js";
import { embedText, bookText } from "../src/lib/embeddings.mjs";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabase = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

console.log("Project:", new URL(url).host);

const { count: total, error: countErr } = await supabase
  .from("books")
  .select("book_id", { count: "exact", head: true });
if (countErr) throw new Error(countErr.message);
console.log("Books this script can see:", total);

if (process.argv.includes("--all")) {
  await supabase.from("books").update({ search_embedding: null }).not("book_id", "is", null);
  console.log("Cleared all vectors; re-indexing everything.");
}

let done = 0;
while (true) {
  const { data, error } = await supabase.rpc("books_missing_embeddings", { max_rows: 50 });
  if (error) throw new Error(error.message);
  if (!data?.length) break;

  for (const b of data) {
    const vec = await embedText(bookText(b));
    const { error: upErr } = await supabase
      .from("books")
      .update({ search_embedding: vec })
      .eq("book_id", b.book_id);
    if (upErr) throw new Error(`${b.title}: ${upErr.message}`);
    done++;
    console.log(`indexed ${done}: ${b.title}`);
  }
}
console.log(`Done. Indexed ${done} book(s).`);