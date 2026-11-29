import { getConfig } from "../core/config.js";
import { pipeline, env } from "@huggingface/transformers";

const MODEL_ID = "Xenova/all-MiniLM-L6-v2";

let extractor = null;
let loadingPromise = null;

import fs from "node:fs";

export async function loadEmbeddingModel() {

    const config = getConfig();
    
    if (extractor) return extractor;

    if (loadingPromise) return loadingPromise;

    fs.mkdirSync(config.modelDir, { recursive: true });

    env.cacheDir = config.modelDir;

    console.log("\nLoading IRIS embedding model...");

    loadingPromise = pipeline("feature-extraction", MODEL_ID, {
        dtype: "q8",
    });

    try {
        extractor = await loadingPromise;
        return extractor;
    } catch (error) {
        loadingPromise = null;
        throw error;
    }
}

export async function embedText(text) {
    if (typeof text !== "string" || !text.trim()) {
        throw new Error("Text cannot be empty");
    }

    const model = await loadEmbeddingModel();

    const output = await model(text, {
        pooling: "mean",
        normalize: true,
    });

    return new Float32Array(output.data);
}
