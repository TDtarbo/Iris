import db from "../database/db.js";
import { deleteEmbedding, deleteEmbeddingsByFile } from "./vectorModel.js";

export function insertChunk(fileId, content) {
  const result = db.prepare(
    "INSERT INTO chunks (file_id, content) VALUES (?, ?)",
  ).run(fileId, content);

  return getChunk(result.lastInsertRowid);
}

export function getChunk(chunkId) {
  return db.prepare(
    "SELECT id, file_id, content FROM chunks WHERE id = ?",
  ).get(chunkId) ?? null;
}

export function getChunks(fileId) {
  return db.prepare(
    "SELECT id, file_id, content FROM chunks WHERE file_id = ? ORDER BY id",
  ).all(fileId);
}

export function deleteChunk(chunkId) {
  return db.transaction(() => {
    deleteEmbedding(chunkId);
    return db.prepare("DELETE FROM chunks WHERE id = ?").run(chunkId).changes > 0;
  })();
}

export function deleteChunksByFile(fileId) {
  return db.transaction(() => {
    deleteEmbeddingsByFile(fileId);
    return db.prepare("DELETE FROM chunks WHERE file_id = ?").run(fileId).changes;
  })();
}
