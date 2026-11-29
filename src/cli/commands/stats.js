import { runStatus } from "../../controllers/statsController.js";

const registerStatsCommand = (program) => {
    program
        .command("stats")
        .description("Show IRIS database statistics")
        .action(() => {
            runStatus();
        });
};

export { registerStatsCommand };
