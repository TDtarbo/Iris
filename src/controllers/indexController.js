import {
    chunkText,
    embedText,
    getTokenCount,
} from "../services/embeddingService.js";
import {
    getAllFiles,
    getFileSignature,
    isDirectory,
    isEmptyText,
    readTextFile,
} from "../utils/fileSystem.js";
import { getSettings } from "../core/config.js";

import { getFileByPath, insertFile } from "../models/fileModel.js";

import { printLines, showError, showSuccess, taskComplete } from "../views/terminalView.js";
import { replaceChunksWithEmbeddings } from "../models/chunkModel.js";

const runIndex = async (dir) => {
    if (isEmptyText(dir)) {
        return showError(["Directory cannot be empty"]);
    }

    if (!isDirectory(dir)) {
        return showError([`${dir} does not exists`]);
    }

    const files = getAllFiles(dir, getSettings());

    if (files.length == 0) {
        return showError([`${dir} is empty`]);
    }

    for (const file of files) {
        const fileHash = getFileSignature(file);
        const existingFile = getFileByPath(file);
        if (existingFile?.hash === fileHash) {
            taskComplete([`unchanged file: ${file}`]);
            continue;
        }

        const content = await readTextFile(file);
        if (isEmptyText(content)) {
            const fileId = existingFile?.id ?? insertFile(file);
            replaceChunksWithEmbeddings(fileId, [], fileHash);
            printLines([`File is empty ${file}`]);
            continue;
        }

        const chunks = await chunkText(content);

        if (chunks.length == 0) {
            return showError([`Chunks are empty for file ${file}`]);
        }

        const fileId = existingFile?.id ?? insertFile(file);
        const chunksWithEmbeddings = [];
        for (const chunk of chunks) {
            await getTokenCount(chunk);
            chunksWithEmbeddings.push({
                content: chunk,
                embedding: await embedText(chunk),
            });
        }
        replaceChunksWithEmbeddings(fileId, chunksWithEmbeddings, fileHash);

        taskComplete([`indexed file: ${file}`]);
    }
};

export { runIndex };
