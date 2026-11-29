import { getConfig } from "./config.js";
import { db } from "../database/db.js";
import { initializeSchema } from "../database/schema.js";

const initializeDatabase = () => {
    const config = getConfig();
    initializeSchema(db);
    return { db, config };
};

export { initializeDatabase };
