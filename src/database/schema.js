const initializeSchema = (db) => {
  const resetSchema = db.transaction(() => {
    db.exec(`
      DROP TABLE IF EXISTS chunks_fts;
      DROP TABLE IF EXISTS chunks_vec;
      DROP TABLE IF EXISTS chunks;
      DROP TABLE IF EXISTS files;
      DROP TABLE IF EXISTS collections;

    CREATE TABLE IF NOT EXISTS files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      path TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS chunks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      file_id INTEGER NOT NULL,
      content TEXT NOT NULL,

      FOREIGN KEY (file_id)
        REFERENCES files(id)
        ON DELETE CASCADE
    );

    CREATE VIRTUAL TABLE IF NOT EXISTS chunks_vec
    USING vec0(embedding float[384]);
    `);
  });

  resetSchema();
};

export { initializeSchema };
