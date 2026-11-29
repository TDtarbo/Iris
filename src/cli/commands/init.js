import { initializeIRIS } from "../../controllers/initController.js"

const registerInitCommand = (program) => {
  program
    .command("init")
    .description("Initialize IRIS on this machine")
    .action(() => {
      initializeIRIS();
    });
}

export { registerInitCommand };
