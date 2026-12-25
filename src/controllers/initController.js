import { initializeDatabase } from "../core/initializeDatabase.js";
import { getSettings } from "../core/config.js";
import { showSuccess, showError } from "../views/terminalView.js";

const initializeIRIS = () => {
    const { db, config } = initializeDatabase();

    try {
        getSettings();
        const version = db.prepare("SELECT vec_version() AS version").get();

        showSuccess([
            "IRIS initialized successfully!",
            `db version: ${version.version}`,
            `db location: ${config.databasePath}`,
            `config location: ${config.configPath}`,
        ]);
    } catch (e) {

        showError([
            "IRIS initialized Failed!",
            e,
        ]);

    }
};

export { initializeIRIS };
