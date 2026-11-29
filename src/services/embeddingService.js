import { getConfig } from "../core/config.js";
import { pipeline, env } from "@huggingface/transformers";

const MODEL_ID = "Xenova/all-MiniLM-L6-v2";

let extractor = null;
let loadingPromise = null;

import fs from "node:fs";
import { isEmptyText } from "../utils/fileSystem.js";

const loadEmbeddingModel = async () => {
    const config = getConfig();

    if (extractor) return extractor;

    if (loadingPromise) return loadingPromise;

    fs.mkdirSync(config.modelDir, { recursive: true });

    env.cacheDir = config.modelDir;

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
};

const embedText = async (text) => {
   

    const model = await loadEmbeddingModel();

    const output = await model(text, {
        pooling: "mean",
        normalize: true,
    });

    return new Float32Array(output.data);
};

const getTokenCount = async (text) => {
    if (isEmptyText(text)) {
        throw new Error("Text cannot be empty");
    }

    const model = await loadEmbeddingModel()


    const tokens = await model.tokenizer(text, {
        truncation: false,
    });

    return tokens.input_ids.dims[1];
};

const chunkText = async (text, chunkSize = 200, overlap = 30) => {

    if(isEmptyText(text)) {
        return
    }

    const model = await loadEmbeddingModel();

    const encoded = await model.tokenizer(text, {
        truncation: false,
        add_special_tokens: false,
    });

    const tokenIds = Array.from(encoded.input_ids.data);
    const chunks = [];

    const step = chunkSize - overlap;

    for (let i = 0; i < tokenIds.length; i += step) {
        const chunkTokens = tokenIds.slice(i, i + chunkSize);

        if (chunkTokens.length === 0) break;

        const decoded = await model.tokenizer.decode(
            chunkTokens,
            { skip_special_tokens: true }
        );

        chunks.push(decoded);

        if (i + chunkSize >= tokenIds.length) break;
    }

    return chunks;
}

export { embedText, getTokenCount, chunkText };
