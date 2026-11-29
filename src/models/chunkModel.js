import { db } from "../database/db.js";
import { deleteEmbedding, deleteEmbeddingsByFile } from "./vectorModel.js";

const insertChunk = (fileId, content) => {
  const result = db.prepare(
    "INSERT INTO chunks (file_id, content) VALUES (?, ?)",
  ).run(fileId, content);

  return getChunk(result.lastInsertRowid);
};

const getChunk = (chunkId) => {
  return db.prepare(
    "SELECT id, file_id, content FROM chunks WHERE id = ?",
  ).get(chunkId) ?? null;
};

const getChunks = (fileId) => {
  return db.prepare(
    "SELECT id, file_id, content FROM chunks WHERE file_id = ? ORDER BY id",
  ).all(fileId);
};

const deleteChunk = (chunkId) => {
  return db.transaction(() => {
    deleteEmbedding(chunkId);
    return db.prepare("DELETE FROM chunks WHERE id = ?").run(chunkId).changes > 0;
  })();
};

const deleteChunksByFile = (fileId) => {
  return db.transaction(() => {
    deleteEmbeddingsByFile(fileId);
    return db.prepare("DELETE FROM chunks WHERE file_id = ?").run(fileId).changes;
  })();
};

export { insertChunk, getChunk, getChunks, deleteChunk, deleteChunksByFile };
