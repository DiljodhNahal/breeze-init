#!/usr/bin/env node

import { program } from "commander";
import readline from "readline";
import createProject from "../src/createProject.js";
import log from "../src/utils/log.js";

function createInterface() {
    return readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
}

function ask(rl, question) {
    return new Promise((resolve) => {
        rl.question(question, (answer) => {
            resolve(answer.trim());
        });
    });
}

async function confirm(rl, question, defaultValue = false) {
    const suffix = defaultValue ? " (Y/n) " : " (y/N) ";
    const answer = (await ask(rl, question + suffix)).toLowerCase();

    if (!answer) return defaultValue;
    if (answer === "y" || answer === "yes") return true;
    if (answer === "n" || answer === "no") return false;
    return defaultValue;
}

program
    .name("breeze-init")
    .description("Initialize a new Express.js starter project with Breeze.")
    .argument("[project-name]", "Name of the new project")
    .option("--auth", "Include authentication setup")
    .option("--db", "Include Postgres database setup")
    .option("--docker", "Include Docker setup")
    .option("--lint", "Include ESLint + Prettier setup")
    .option("--test", "Include Vitest testing setup")
    .option("--no-git", "Skip Git initialization")
    .option("--docs", "Include Swagger API documentation")
    .action(async (projectName, options) => {
        const hasAnyFlag =
            options.auth ||
            options.db ||
            options.docker ||
            options.lint ||
            options.test ||
            options.noGit ||
            options.docs;

        // name + at least one flag, continue with project creation
        if (projectName && hasAnyFlag) {
            await createProject(projectName, options);
            return;
        }

        const rl = createInterface();

        log("Initializing a new 💨 Breeze project")

        // no name, but some flags, prompt for name and continue with project creation
        if (!projectName && hasAnyFlag) {
            let name = await ask(rl, "Project name: ");
            while (!name) {
                name = await ask(rl, "Project name (required): ");
            }
            rl.close();
            await createProject(name, options);
            return;
        }

        // no name and no flags, prompt for all options
        let name = projectName;
        if (!name) {
            name = await ask(rl, "Project name: ");
            while (!name) {
                name = await ask(rl, "Project name (required): ");
            }
        }

        const interactiveOptions = { ...options };

        // Authentication
        if (!interactiveOptions.auth) {
            interactiveOptions.auth = await confirm(rl, "Include authentication setup?", false);
        }

        // Database
        if (!interactiveOptions.db) {
            interactiveOptions.db = await confirm(rl, "Include Postgres database setup?", false);
        }

        // Docker
        if (!interactiveOptions.docker) {
            interactiveOptions.docker = await confirm(rl, "Include Docker setup?", false);
        }

        // Linting
        if (!interactiveOptions.lint) {
            interactiveOptions.lint = await confirm(rl, "Include ESLint + Prettier setup?", true);
        }

        // Testing
        if (!interactiveOptions.test) {
            interactiveOptions.test = await confirm(rl, "Include Vitest testing setup?", true);
        }

        // Documentation
        if (!interactiveOptions.docs) {
            interactiveOptions.docs = await confirm(rl, "Include Swagger API documentation?", true);
        }

        // Git
        if (interactiveOptions.noGit === undefined || interactiveOptions.noGit === false) {
            const initGit = await confirm(rl, "Initialize a Git repository?", true);
            interactiveOptions.noGit = !initGit;
        }

        rl.close();

        await createProject(name, interactiveOptions);
    });

program.parse();