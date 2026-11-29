import db from "../database/db.js";
import { deleteEmbeddingsByFile } from "./vectorModel.js";

export function insertFile(filePath) {
  db.prepare("INSERT OR IGNORE INTO files (path) VALUES (?)").run(filePath);
  return getFileByPath(filePath);
}

export function getFile(fileId) {
  return db.prepare("SELECT id, path FROM files WHERE id = ?").get(fileId) ?? null;
}

export function getFileByPath(filePath) {
  return db.prepare("SELECT id, path FROM files WHERE path = ?").get(filePath) ?? null;
}

export function getAllFiles() {
  return db.prepare("SELECT id, path FROM files ORDER BY id").all();
}

export function deleteFile(fileId) {
  return db.transaction(() => {
    deleteEmbeddingsByFile(fileId);
    return db.prepare("DELETE FROM files WHERE id = ?").run(fileId).changes > 0;
  })();
}
