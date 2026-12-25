import { db } from "../database/db.js";
import { deleteEmbeddingsByFile } from "./vectorModel.js";

const insertFile = (filePath) => {
    db.prepare("INSERT OR IGNORE INTO files (path, hash) VALUES (?, '')").run(
        filePath,
    );

    return getFileByPath(filePath).id;
};

const getFile = (fileId) => {
    return (
        db.prepare("SELECT id, path, hash FROM files WHERE id = ?").get(fileId) ??
        null
    );
};

const getFileByPath = (filePath) => {
    return (
        db.prepare("SELECT id, path, hash FROM files WHERE path = ?").get(filePath) ??
        null
    );
};

const getAllFiles = () => {
    return db.prepare("SELECT id, path FROM files ORDER BY id").all();
};

const deleteFile = (fileId) => {
    return db.transaction(() => {
        deleteEmbeddingsByFile(fileId);
        return (
            db.prepare("DELETE FROM files WHERE id = ?").run(fileId).changes > 0
        );
    })();
};

export { insertFile, getFile, getFileByPath, getAllFiles, deleteFile };
