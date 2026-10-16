   export async function register() {
     if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.VERCEL) return;
     try {
       const { warmUp } = await import("./lib/embeddings.mjs");
       warmUp();
     } catch (e) {
       console.error("Embedding warm-up skipped:", e?.message ?? e);
     }
   }