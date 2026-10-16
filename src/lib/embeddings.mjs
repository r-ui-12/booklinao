import { pipeline } from "@huggingface/transformers";

let extractor = null;

async function getExtractor() {
  if (!extractor) {
    extractor = pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2").catch((e) => {
      extractor = null;
      throw e;
    });
  }
  return extractor;
}

export async function embedText(text) {
  const extract = await getExtractor();
  const out = await extract(text, { pooling: "mean", normalize: true });
  return Array.from(out.data);
}

export function bookText(b) {
  return [b.title, b.author && `by ${b.author}`, b.genre, b.description, b.publisher]
    .filter(Boolean)
    .join(". ")
    .slice(0, 1500);
}