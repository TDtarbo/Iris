import fs from "node:fs";
import Database from "better-sqlite3";
import * as sqliteVec from "sqlite-vec";
import { getConfig } from "../core/config.js";

const config = getConfig();
fs.mkdirSync(config.appDir, { recursive: true });
fs.mkdirSync(config.modelDir, { recursive: true });

const db = new Database(config.databasePath);

try {
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  sqliteVec.load(db);
} catch (error) {
  db.close();
  throw error;
}

export { db };
export default db;
