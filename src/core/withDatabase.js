import { db } from "../database/db.js";

const withDatabase = (callback) => {
    return callback(db);
};

export { withDatabase };
