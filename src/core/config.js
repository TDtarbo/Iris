import os from "node:os";
import path from "node:path";

const getConfig = () => {
  const dataHome =
    process.env.XDG_DATA_HOME ||
    path.join(os.homedir(), ".local", "share");

  const appDir = path.join(dataHome, "iris");

  return {
    appDir,
    databasePath: path.join(appDir, "iris.db"),
    modelDir: path.join(appDir, "models"),
    configPath: path.join(appDir, "config.json")
  };
};

export { getConfig };
