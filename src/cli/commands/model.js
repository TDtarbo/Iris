import { getConfig } from "../../core/config.js";
import {
  embedText,
  EMBEDDING_MODEL,
  EMBEDDING_DIMENSIONS
} from "../../embeddings/model.js";

import fs from "node:fs";

const registerModelCommand = (program) => {
  program
    .command("model")
    .description("Download and test the local embedding model")
    .action(async () => {
      const config = getConfig();

      fs.mkdirSync(config.modelDir, {
        recursive: true
      });

      console.log("\nLoading IRIS embedding model...");
      console.log(`Model: ${EMBEDDING_MODEL}`);

      try {
        const vector = await embedText(
          "IRIS is a local semantic file search engine.",
          config.modelDir
        );

        console.log("\nModel loaded successfully!");
        console.log(`Dimensions: ${vector.length}`);
        console.log(`Expected:   ${EMBEDDING_DIMENSIONS}`);
        console.log(`Sample:     ${Array.from(vector.slice(0, 5)).join(", ")}`);
        console.log("\nEmbedding engine is ready.\n");

        if (vector.length !== EMBEDDING_DIMENSIONS) {
          throw new Error("Unexpected embedding dimensions");
        }
      } catch (error) {
        console.error("\nModel initialization failed:");
        console.error(error.message);
        process.exitCode = 1;
      }
    });
}

export { registerModelCommand } 
