import { db } from "../database/db.js";

export function withDatabase(callback) {
    return callback(db);
}
