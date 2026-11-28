
import Database from "better-sqlite3";
import * as sqliteVec from "sqlite-vec";

export function createDatabase(dbPath) {
  const db = new Database(dbPath);

  try {
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");

    // Load vector search into this SQLite connection.
    sqliteVec.load(db);

    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}
