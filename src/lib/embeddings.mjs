let extractor = null;

async function getExtractor() {
  if (!extractor) {
    extractor = (async () => {
      const { pipeline, env } = await import("@huggingface/transformers");
      // Vercel's filesystem is read-only except /tmp. Only override it there,
      // so local dev keeps using its normal cache folder.
      if (process.env.VERCEL) env.cacheDir = "/tmp/hf-cache";
      return pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
    })().catch((e) => {
      extractor = null; // allow a retry on the next request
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