
import { bootstrap } from "../../core/bootstrap.js";

const registerInitCommand = (program) => {
  program
    .command("init")
    .description("Initialize IRIS on this machine")
    .action(() => {
      const { db, config } = bootstrap();

      try {
        const version = db
          .prepare("SELECT vec_version() AS version")
          .get();

        console.log("\nIRIS initialized successfully!");
        console.log(`Database: ${config.databasePath}`);
        console.log(`Vector extension: ${version.version}`);
        console.log("\nReady to index your files.\n");
      } finally {
        db.close();
      }
    });
}

export { registerInitCommand }