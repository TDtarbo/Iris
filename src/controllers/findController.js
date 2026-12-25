import path from "node:path";
import { embedText, getTokenCount } from "../services/embeddingService.js";
import { isEmptyText } from "../utils/fileSystem.js";
import { getFile } from "../models/fileModel.js";
import { searchSimilar } from "../models/vectorModel.js";
import {
    printSearchResult,
    showError,
    showSuccess,
    taskOngoing,
} from "../views/terminalView.js";

const RESULT_LIMIT = 5;

const runSearch = async (query) => {
    taskOngoing(["FINDING..."]);

    if (isEmptyText(query)) {
        return showError(["Text cannot be empty"]);
    }

    try {
        if ((await getTokenCount(query)) > 200) {
            return showError([
                "Token limit exceeded for the search query, try something short",
            ]);
        }

        const vector = await embedText(query);
        const matches = searchSimilar(vector, RESULT_LIMIT);

        if (matches.length === 0) {
            return showSuccess([
                "No matching files found. Index files first with `iris index <dir>`.",
            ]);
        }

        const resultsByFile = new Map();
        for (const match of matches) {
            const file = getFile(match.fileId);
            if (!file) continue;

            const result = resultsByFile.get(file.id);
            if (!result) {
                resultsByFile.set(file.id, {
                    name: path.basename(file.path),
                    path: file.path,
                    content: match.content,
                    distance: match.distance,
                });
            } else if (match.distance < result.distance) {
                result.content = match.content;
                result.distance = match.distance;
            }
        }

        const results = [...resultsByFile.values()]
            .sort((left, right) => left.distance - right.distance)
            .slice(0, RESULT_LIMIT);

        if (results.length === 0) {
            return showSuccess([
                "No matching files found. Index files first with `iris index <dir>`.",
            ]);
        }

        showSuccess(["Search results:\n"]);

        results.forEach((result, index) => {
            let relevance = "Most relevant";
            if (result.distance > 2) {
                relevance = "Least relevant";
            } else if (result.distance > 1) {
                relevance = "Somewhat relevant";
            }

            printSearchResult({ ...result, index, relevance });
        });

    } catch (error) {
        showError([`Search failed: ${error.message}`]);
        process.exitCode = 1;
    }
};

export { runSearch };
