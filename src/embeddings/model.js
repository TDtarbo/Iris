
import { pipeline, env } from "@huggingface/transformers";

const MODEL_ID = "Xenova/all-MiniLM-L6-v2";

let extractor = null;
let loadingPromise = null;

export async function loadEmbeddingModel(modelDir) {
  if (extractor) {
    return extractor;
  }

  if (loadingPromise) {
    return loadingPromise;
  }

  env.cacheDir = modelDir;

  loadingPromise = pipeline(
    "feature-extraction",
    MODEL_ID,
    {
      dtype: "q8"
    }
  );

  try {
    extractor = await loadingPromise;
    return extractor;
  } catch (error) {
    loadingPromise = null;
    throw error;
  }
}

export async function embedText(text, modelDir) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Text cannot be empty");
  }

  const model = await loadEmbeddingModel(modelDir);

  const output = await model(text, {
    pooling: "mean",
    normalize: true
  });

  return new Float32Array(output.data);
}

export const EMBEDDING_DIMENSIONS = 384;
export const EMBEDDING_MODEL = MODEL_ID;
