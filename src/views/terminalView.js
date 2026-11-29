import chalk from "chalk";

const showSuccess = (messages) => {
    console.log(chalk.greenBright(`\n✓ SUCCESS\n`));

    printLines(messages);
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

const center = (text) => {
    const width = process.stdout.columns || 80;
    const padding = Math.max(0, Math.floor((width - text.length) / 2));

    return " ".repeat(padding) + text;
};

export { showSuccess, showError, printLines };
