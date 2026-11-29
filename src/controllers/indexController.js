import { chunkText, embedText, getTokenCount } from "../services/embeddingService.js";
import {
    getAllFiles,
    isDirectory,
    isEmptyText,
    readTextFile,
} from "../utils/fileSystem.js";

import { printLines, showError } from "../views/terminalView.js";

const runIndex = async (dir) => {
    if (isEmptyText(dir)) {
        return showError(["Directory cannot be empty"]);
    }

    if (!isDirectory(dir)) {
        return showError([`${dir} does not exists`]);
    }

    const files = getAllFiles(dir);

    if (files.length == 0) {
        return showError([`${dir} is empty`]);
    }

    for (const file of files) {
        const content = await readTextFile(file);
        if (isEmptyText(content)) {
            return printLines([`File is empty ${file}`]);
        }

        printLines([ "\n", `working file: ${file}`,"\n"])

        const chunks = await chunkText(content);

        if (chunks.length == 0) {
            return showError([`Chunks are empty for file ${file}`])
        }

        for (const chunk of chunks) {
            const tokenCount = await getTokenCount(chunk);
            const embeddedChunk = await embedText(chunk)
            printLines([`chunk: ${chunk}`, `embedded chunk: ${embeddedChunk.slice(0,5).join(", ")}`,`token count: ${tokenCount}`, "\n"])
        }

    }
};

export { runIndex };
