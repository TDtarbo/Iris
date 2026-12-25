import { runStatus } from "../../controllers/statusController.js";

const registerStatusCommand = (program) => {
    program
        .command("status")
        .description("Show IRIS database statistics")
        .action(() => {
            runStatus();
        });
};


export { registerStatusCommand };
