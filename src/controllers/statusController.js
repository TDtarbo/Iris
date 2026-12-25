import { withDatabase } from "../core/withDatabase.js";
import { getStatus } from "../models/statusModel.js";
import { printLines } from "../views/terminalView.js";

const runStatus = () => {

    const result = withDatabase(getStatus);

    printLines([
        `chunks: ${result.chunks}`,
        `files: ${result.files}`,
        `embeddings: ${result.embeddings}`,
    ]);
};

export { runStatus };
