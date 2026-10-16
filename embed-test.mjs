   import { pipeline } from "@huggingface/transformers";

   const extract = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
   const out = await extract("a story about grief and healing", { pooling: "mean", normalize: true });
   console.log("vector length:", out.data.length);