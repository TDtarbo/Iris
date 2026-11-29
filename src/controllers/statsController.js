import { withDatabase } from "../core/withDatabase.js";
import { getStats } from "../models/statsModel.js";
import { printLines } from "../views/terminalView.js";

const runStatus = () => {

    const result = withDatabase(getStats);

    printLines([
        `chunks: ${result.chunks}`,
        `files: ${result.files}`,
        `embeddings: ${result.embeddings}`,
    ]);
};

export { runStatus };
