import { embedText } from "../../embeddings/model.js";

const registerFindCommand = (program) => {
    program
        .command("find")
        .argument("[query]")
        .description("Find files using a prompt")
        .action(async (query) => {
            try {
                const vector = await embedText(query);

                console.log(
                    `Vector:     ${vector.slice(0,5). join(", ")}`,
                );
            } catch (error) {
                console.error("\nModel initialization failed:");
                console.error(error.message);
                process.exitCode = 1;
            }
        });
};

export { registerFindCommand };
