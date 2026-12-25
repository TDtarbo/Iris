const getStatus = (db) => {
    return {
        chunks: db.prepare("SELECT COUNT(*) AS count FROM chunks").get().count,
        files: db.prepare("SELECT COUNT(*) AS count FROM files").get().count,
        embeddings: db.prepare("SELECT COUNT(*) AS count FROM chunks_vec").get()
            .count,
    };
};


export { getStatus };

