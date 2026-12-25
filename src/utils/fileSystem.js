import fs from "node:fs";
import path from "node:path";
import fsAsync from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const isDirectory = (dir) => {
    try {
        return fs.statSync(dir).isDirectory();
    } catch {
        return false;
    }
};

const getFileSignature = (filePath) => {
    const { size, mtimeMs } = fs.statSync(filePath);
    return createHash("sha256").update(`${size}:${mtimeMs}`).digest("hex");
};

const getAllFiles = (dir, settings = {}, rootDir = dir) => {
    let files = [];

    const entries = fs.readdirSync(dir, {
        withFileTypes: true,
    });

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            const relativePath = path.relative(rootDir, fullPath);
            const excluded = (settings.excludeDirs ?? []).some((excludedDir) =>
                [entry.name, relativePath].includes(excludedDir),
            );
            if (!excluded) {
                files.push(...getAllFiles(fullPath, settings, rootDir));
            }
        } else if (
            entry.isFile() &&
            !(settings.excludeExtensions ?? []).includes(
                path.extname(entry.name).toLowerCase(),
            )
        ) {
            files.push(fullPath);
        }
    }

    return files;
};

const readTextFile = async (filePath) => {
    if (path.extname(filePath).toLowerCase() === ".pdf") {
        const data = new Uint8Array(await fsAsync.readFile(filePath));
        const standardFontDataUrl = fileURLToPath(new URL(
            "../../standard_fonts/",
            import.meta.resolve("pdfjs-dist/legacy/build/pdf.mjs"),
        ));
        const loadingTask = getDocument({ data, standardFontDataUrl });
        const pdf = await loadingTask.promise;

        try {
            const pages = [];
            for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
                const page = await pdf.getPage(pageNumber);
                const textContent = await page.getTextContent();
                const pageText = textContent.items
                    .map((item) => {
                        if (!("str" in item)) return "";
                        return `${item.str}${item.hasEOL ? "\n" : " "}`;
                    })
                    .join("")
                    .trim();
                pages.push(pageText);
            }

            return pages.join("\n\n");
        } finally {
            await loadingTask.destroy();
        }
    }

    const content = await fsAsync.readFile(filePath, "utf-8");
    return content;
};

const isEmptyText = (text) => {
    if (typeof text !== "string" || !text.trim()) {
        return true;
    }

    return false;
};

export { isDirectory, getAllFiles, getFileSignature, readTextFile, isEmptyText };
