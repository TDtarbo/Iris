import { bootstrap } from "../../core/bootstrap.js";

const registerStatsCommand = (program) => {
  program
    .command("stats")
    .description("Show IRIS database statistics")
    .action(() => {
      const { db } = bootstrap();

      try {
        const collections = db
          .prepare("SELECT COUNT(*) AS count FROM collections")
          .get().count;

        const files = db
          .prepare("SELECT COUNT(*) AS count FROM files")
          .get().count;

        const chunks = db
          .prepare("SELECT COUNT(*) AS count FROM chunks")
          .get().count;

        console.log("\nIRIS Statistics");
        console.log("----------------");
        console.log(`Collections: ${collections}`);
        console.log(`Files:       ${files}`);
        console.log(`Chunks:      ${chunks}\n`);
      } finally {
        db.close();
      }
    });
}

export { registerStatsCommand };
