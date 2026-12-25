import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const DEFAULT_SETTINGS = {
    excludeDirs: ["node_modules", ".git"],
    excludeExtensions: [".png", ".jpg", ".jpeg", ".gif", ".webp", ".zip"],
};

const formatConfig = (settings) =>
    [
        "# IRIS settings. Repeat a directive to add another value.",
        "# Directories can be a directory name or a path relative to the indexed root.",
        "# Extensions are case-insensitive and may include the leading dot.",
        ...settings.excludeDirs.map((dir) => `exclude_dir = ${dir}`),
        ...settings.excludeExtensions.map(
            (extension) => `exclude_extension = ${extension}`,
        ),
        "",
    ].join("\n");

const normalizeExtensions = (extensions) =>
    extensions.map((extension) => {
        const normalized = extension.toLowerCase();
        return normalized.startsWith(".") ? normalized : `.${normalized}`;
    });

const parseConfig = (contents, configPath) => {
    const trimmed = contents.trim();
    if (trimmed.startsWith("{")) {
        try {
            const legacy = JSON.parse(trimmed);
            return {
                excludeDirs: Array.isArray(legacy.excludeDirs)
                    ? legacy.excludeDirs.filter(
                          (value) => typeof value === "string",
                      )
                    : DEFAULT_SETTINGS.excludeDirs,
                excludeExtensions: normalizeExtensions(
                    Array.isArray(legacy.excludeExtensions)
                        ? legacy.excludeExtensions.filter(
                              (value) => typeof value === "string",
                          )
                        : DEFAULT_SETTINGS.excludeExtensions,
                ),
            };
        } catch (error) {
            throw new Error(
                `Could not read IRIS config at ${configPath}: ${error.message}`,
            );
        }
    }

    const settings = { excludeDirs: [], excludeExtensions: [] };
    for (const [index, line] of contents.split(/\r?\n/).entries()) {
        const value = line.trim();
        if (!value || value.startsWith("#")) continue;

        const separator = value.indexOf("=");
        if (separator < 0) {
            throw new Error(
                `Invalid IRIS config line ${index + 1} in ${configPath}`,
            );
        }

        const key = value.slice(0, separator).trim().toLowerCase();
        let entry = value.slice(separator + 1).trim();
        if (
            (entry.startsWith('"') && entry.endsWith('"')) ||
            (entry.startsWith("'") && entry.endsWith("'"))
        ) {
            entry = entry.slice(1, -1);
        }
        if (!entry) {
            throw new Error(
                `Empty value on IRIS config line ${index + 1} in ${configPath}`,
            );
        }

        if (key === "exclude_dir" || key === "exclude_dirs") {
            settings.excludeDirs.push(
                ...(key === "exclude_dirs" ? entry.split(",") : [entry])
                    .map((item) => item.trim())
                    .filter(Boolean),
            );
        } else if (
            ["exclude_extension", "exclude_ext", "exclude_extensions"].includes(
                key,
            )
        ) {
            const extensions =
                key === "exclude_extensions" ? entry.split(",") : [entry];
            settings.excludeExtensions.push(
                ...normalizeExtensions(
                    extensions.map((item) => item.trim()).filter(Boolean),
                ),
            );
        } else {
            throw new Error(
                `Unknown IRIS config setting '${key}' on line ${index + 1} in ${configPath}`,
            );
        }
    }
    return settings;
};

const getConfig = () => {
    const dataHome =
        process.env.XDG_DATA_HOME || path.join(os.homedir(), ".local", "share");

    const appDir = path.join(dataHome, "iris");

    return {
        appDir,
        databasePath: path.join(appDir, "iris.db"),
        modelDir: path.join(appDir, "models"),
        configPath: path.join(appDir, "iris.config"),
    };
};

const getSettings = () => {
    const { appDir, configPath } = getConfig();
    fs.mkdirSync(appDir, { recursive: true });

    if (!fs.existsSync(configPath)) {
        const oldConfigPath = path.join(appDir, "config.json");
        let initialSettings = DEFAULT_SETTINGS;
        if (fs.existsSync(oldConfigPath)) {
            try {
                initialSettings = JSON.parse(
                    fs.readFileSync(oldConfigPath, "utf8"),
                );
            } catch (error) {
                throw new Error(
                    `Could not migrate IRIS config at ${oldConfigPath}: ${error.message}`,
                );
            }
        }
        fs.writeFileSync(
            configPath,
            formatConfig({
                excludeDirs: Array.isArray(initialSettings.excludeDirs)
                    ? initialSettings.excludeDirs.filter(
                          (value) => typeof value === "string",
                      )
                    : DEFAULT_SETTINGS.excludeDirs,
                excludeExtensions: normalizeExtensions(
                    Array.isArray(initialSettings.excludeExtensions)
                        ? initialSettings.excludeExtensions.filter(
                              (value) => typeof value === "string",
                          )
                        : DEFAULT_SETTINGS.excludeExtensions,
                ),
            }),
        );
    }

    const contents = fs.readFileSync(configPath, "utf8");
    const settings = parseConfig(contents, configPath);
    if (contents.trim().startsWith("{")) {
        fs.writeFileSync(configPath, formatConfig(settings));
    }
    return settings;
};

export { getConfig, getSettings };
