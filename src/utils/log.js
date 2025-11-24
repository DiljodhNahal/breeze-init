import chalk from "chalk";

const colors = {
    SUCCESS: chalk.green,
    ERROR: chalk.red,
    WARNING: chalk.yellow,
    INFO: chalk.cyan,
};

export default function log(message, type = "INFO") {
    const color = colors[type] || colors.INFO;
    const logo = chalk.bold.underline("[💨 Breeze]");
    console.log(color(`${logo} ${message}`),);
};