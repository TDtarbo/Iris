import { db } from "../database/db.js";

const vectorToBuffer = (vector) => {
    if (!(vector instanceof Float32Array) || vector.length !== 384) {
        throw new Error("Embedding must be a 384-value Float32Array");
    }

    return Buffer.from(vector.buffer, vector.byteOffset, vector.byteLength);
};

const insertEmbedding = (chunkId, vector) => {
    if (!db.prepare("SELECT 1 FROM chunks WHERE id = ?").get(chunkId)) {
        throw new Error(`Chunk ${chunkId} does not exist`);
    }

    const buffer = vectorToBuffer(vector);
    db.transaction(() => {
        db.prepare("DELETE FROM chunks_vec WHERE rowid = ?").run(chunkId);
        db.prepare(
            "INSERT INTO chunks_vec (rowid, embedding) VALUES (?, ?)",
        ).run(BigInt(chunkId), buffer);
    })();
};

const getEmbedding = (chunkId) => {
    const row = db
        .prepare("SELECT embedding FROM chunks_vec WHERE rowid = ?")
        .get(chunkId);

    if (!row) return null;
    const bytes = Buffer.from(row.embedding);
    return new Float32Array(
        bytes.buffer.slice(
            bytes.byteOffset,
            bytes.byteOffset + bytes.byteLength,
        ),
    );
};

const searchSimilar = (vector, limit = 5) => {
    if (!Number.isInteger(limit) || limit < 1) {
        throw new Error("Search limit must be a positive integer");
    }

    return db
        .prepare(
            `
    SELECT chunks.id AS chunkId,
           chunks.content AS content,
           chunks.file_id AS fileId,
           chunks_vec.distance AS distance
    FROM chunks_vec
    JOIN chunks ON chunks.id = chunks_vec.rowid
    WHERE chunks_vec.embedding MATCH ? AND k = ?
    ORDER BY chunks_vec.distance
  `,
        )
        .all(vectorToBuffer(vector), limit);
};

const deleteEmbedding = (chunkId) => {
    return (
        db.prepare("DELETE FROM chunks_vec WHERE rowid = ?").run(chunkId)
            .changes > 0
    );
};

const deleteEmbeddingsByFile = (fileId) => {
    return db
        .prepare(
            `
    DELETE FROM chunks_vec
    WHERE rowid IN (SELECT id FROM chunks WHERE file_id = ?)
  `,
        )
        .run(fileId).changes;
};

export {
    insertEmbedding,
    getEmbedding,
    searchSimilar,
    deleteEmbedding,
    deleteEmbeddingsByFile,
};
