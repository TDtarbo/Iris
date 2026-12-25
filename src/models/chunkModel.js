import { db } from "../database/db.js";
import {
    deleteEmbedding,
    deleteEmbeddingsByFile,
    getEmbedding,
    insertEmbedding,
} from "./vectorModel.js";

const insertChunk = (fileId, content) => {
    const result = db
        .prepare("INSERT INTO chunks (file_id, content) VALUES (?, ?)")
        .run(fileId, content);

    return getChunk(result.lastInsertRowid);
};

const insertChunkWithEmbedding = (fileId, content, embedding) =>
    db.transaction(() => {
        const chunk = insertChunk(fileId, content);
        insertEmbedding(chunk.id, embedding);
        return chunk;
    })();

const replaceChunksWithEmbeddings = (fileId, chunks, fileHash) =>
    db.transaction(() => {
        deleteEmbeddingsByFile(fileId);
        db.prepare("DELETE FROM chunks WHERE file_id = ?").run(fileId);

        for (const { content, embedding } of chunks) {
            const result = db
                .prepare("INSERT INTO chunks (file_id, content) VALUES (?, ?)")
                .run(fileId, content);
            insertEmbedding(result.lastInsertRowid, embedding);
        }

        db.prepare("UPDATE files SET hash = ? WHERE id = ?").run(fileHash, fileId);
    })();

const getChunk = (chunkId) => {
    return (
        db
            .prepare("SELECT id, file_id, content FROM chunks WHERE id = ?")
            .get(chunkId) ?? null
    );
};

const getChunks = (fileId) => {
    return db
        .prepare(
            "SELECT id, file_id, content FROM chunks WHERE file_id = ? ORDER BY id",
        )
        .all(fileId);
};

const deleteChunk = (chunkId) => {
    return db.transaction(() => {
        deleteEmbedding(chunkId);
        return (
            db.prepare("DELETE FROM chunks WHERE id = ?").run(chunkId).changes >
            0
        );
    })();
};

const deleteChunksByFile = (fileId) => {
    return db.transaction(() => {
        deleteEmbeddingsByFile(fileId);
        return db.prepare("DELETE FROM chunks WHERE file_id = ?").run(fileId)
            .changes;
    })();
};

export {
    insertChunk,
    insertChunkWithEmbedding,
    replaceChunksWithEmbeddings,
    getChunk,
    getChunks,
    deleteChunk,
    deleteChunksByFile,
};
