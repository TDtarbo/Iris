import { embedText, getTokenCount } from "../services/embeddingService.js";
import { isEmptyText } from "../utils/fileSystem.js";
import { showError, showSuccess } from "../views/terminalView.js";

const runSearch = async (query) => {

    if (isEmptyText(query)) {
        return showError(["Text cannot be empty"]);
    }

    if(await getTokenCount(query) > 200) {
        return showError(["Token limit exceeded for the search query, try something short"]);
    }

    try {
        const vector = await embedText(query);
        showSuccess([`Vector:     ${vector.slice(0, 5).join(", ")}`]);
    } catch (error) {
        showError(["Model initialization failed:"], error.message);
        process.exitCode = 1;
    }
};

export { runSearch };
