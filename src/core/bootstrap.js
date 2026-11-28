
import fs from "node:fs";
import { getConfig } from "./config.js";
import { createDatabase } from "../database/connection.js";
import { initializeSchema } from "../database/schema.js";

export function bootstrap() {
  const config = getConfig();

  fs.mkdirSync(config.appDir, { recursive: true });
  fs.mkdirSync(config.modelDir, { recursive: true });

  const db = createDatabase(config.databasePath);

  try {
    initializeSchema(db);

    return { db, config };
  } catch (error) {
    db.close();
    throw error;
  }
}
