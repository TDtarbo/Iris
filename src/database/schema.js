
export function initializeSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS collections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      root_path TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      collection_id INTEGER NOT NULL,
      path TEXT NOT NULL,
      filename TEXT NOT NULL,
      extension TEXT,
      content_hash TEXT,
      size INTEGER,
      modified_at TEXT,
      indexed_at TEXT,

      UNIQUE(collection_id, path),

      FOREIGN KEY (collection_id)
        REFERENCES collections(id)
        ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS chunks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      file_id INTEGER NOT NULL,
      chunk_index INTEGER NOT NULL,
      content TEXT NOT NULL,
      page_number INTEGER,
      section_title TEXT,
      token_count INTEGER,

      UNIQUE(file_id, chunk_index),

      FOREIGN KEY (file_id)
        REFERENCES files(id)
        ON DELETE CASCADE
    );

    CREATE VIRTUAL TABLE IF NOT EXISTS chunks_fts
    USING fts5(
      content,
      content='chunks',
      content_rowid='id'
    );

    CREATE TRIGGER IF NOT EXISTS chunks_ai
    AFTER INSERT ON chunks
    BEGIN
      INSERT INTO chunks_fts(rowid, content)
      VALUES (new.id, new.content);
    END;

    CREATE TRIGGER IF NOT EXISTS chunks_ad
    AFTER DELETE ON chunks
    BEGIN
      INSERT INTO chunks_fts(chunks_fts, rowid, content)
      VALUES ('delete', old.id, old.content);
    END;

    CREATE TRIGGER IF NOT EXISTS chunks_au
    AFTER UPDATE OF content ON chunks
    BEGIN
      INSERT INTO chunks_fts(chunks_fts, rowid, content)
      VALUES ('delete', old.id, old.content);

      INSERT INTO chunks_fts(rowid, content)
      VALUES (new.id, new.content);
    END;
  `);
}
