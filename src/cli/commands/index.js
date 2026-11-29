import { runIndex } from "../../controllers/indexController.js"

const registerIndexCommand = (program) => {

    program
        .command("index")
        .arguments("<dir>")
        .description("index the files in a given directory")
        .action((dir) => {
            runIndex(dir)
        })

}

export { registerIndexCommand };

