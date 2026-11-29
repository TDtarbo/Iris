import fs from "node:fs";
import path from "node:path";
import fsAsync from "node:fs/promises";

const isDirectory = (dir) => {
    try {
        return fs.statSync(dir).isDirectory();
    } catch {
        return false;
    }
};

const getAllFiles = (dir) => {
    let files = [];

    const entries = fs.readdirSync(dir, {
        withFileTypes: true,
    });

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            files.push(...getAllFiles(fullPath));
        } else if (entry.isFile()) {
            files.push(fullPath);
        }
    }

    return files;
};

const readTextFile = async (filePath) => {
    const content = await fsAsync.readFile(filePath, "utf-8");
    return content;
};

const isEmptyText = (text) => {
    if (typeof text !== "string" || !text.trim()) {
        return true;
    }

    return false;
};

export { isDirectory, getAllFiles, readTextFile, isEmptyText };
