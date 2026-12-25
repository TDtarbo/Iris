import { runSearch } from "../../controllers/findController.js";

const registerFindCommand = (program) => {
    program
        .command("find")
        .argument("[query]")
        .description("Find files using a prompt")
        .action(async (query) => {
            runSearch(query);
        });
};

export { registerFindCommand }; 
