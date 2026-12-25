import chalk from "chalk";
import { pathToFileURL } from "node:url";

const showSuccess = (messages) => {
    console.log(chalk.greenBright(`\n✓ SUCCESS\n`));

    printLines(messages);
};

const taskOngoing = (message) => {
    console.log(chalk.greenBright(`⌕ ${message}`));
};

const taskComplete = (message) => {
    console.log(chalk.greenBright(`✓ ${message}`));
};

const taskFailed = (message) => {
    console.log(chalk.redBright(`✖ ${message}`));
};

const showError = (messages) => {
    console.log(chalk.redBright(`\n✖ ERROR\n`));

    printLines(messages);
};

const printLines = (messages) => {
    messages.forEach((message) => {
        console.log(`${message}`);
    });
};

const printSearchResult = (result) => {
    const fileUrl = pathToFileURL(result.path).href;
    console.log(
        `${chalk.greenBright(`${result.index}. `)}${chalk.yellowBright(`${result.name} `)}${chalk.yellowBright(`(${result.relevance}/ ${result.distance}) : `)}${chalk.white.underline(`${fileUrl}`)}`,
    );
};

const center = (text) => {
    const width = process.stdout.columns || 80;
    const padding = Math.max(0, Math.floor((width - text.length) / 2));

    return " ".repeat(padding) + text;
};

export {
    showSuccess,
    showError,
    printLines,
    taskComplete,
    taskFailed,
    taskOngoing,
    printSearchResult,
};
