import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";
import ora from "ora";
import log from "./utils/log.js";
import {
    applyLintFeature,
    applyDockerFeature,
    applyDbFeature,
    applyAuthFeature,
    applyDocsFeature,
    applyTestFeature
} from "./features/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default async function createProject(name, options) {
    const targetDir = path.join(process.cwd(), name);
    const spinner = ora();

    // Check if the directory already exists
    if (fs.existsSync(targetDir)) {
        log(`Directory "${name}" already exists. Choose a different name.`, "ERROR");
        process.exit(1);
    }

    // Check if authentication is enabled without a database
    if (options.auth && !options.db) {
        log("Authentication requires a database. Enabling --db flag automatically...", "WARNING");
        options.db = true;
    }


    log(`Creating a new 💨 Breeze project: ${name}`, "SUCCESS");

    // Parse feature flags
    const enabledFeatures = [];
    if (options.auth) enabledFeatures.push("auth");
    if (options.db) enabledFeatures.push(`db:${options.db}`);
    if (options.docker) enabledFeatures.push("docker");
    if (options.lint) enabledFeatures.push("lint");
    if (options.test) enabledFeatures.push("test");
    if (options.noGit) enabledFeatures.push("noGit");
    if (options.docs) enabledFeatures.push("docs");

    // Create the project folder
    spinner.start("Creating project folder");
    fs.mkdirSync(targetDir);
    spinner.succeed();

    // Move the base template into the project folder
    spinner.start("Copying base Express template");
    const baseTemplateDir = path.join(__dirname, "../templates/base");
    fs.copySync(baseTemplateDir, targetDir);
    spinner.succeed();

    // Add ESLint + Prettier
    if (options.lint) {
        spinner.start("Adding ESLint and Prettier support");
        applyLintFeature(targetDir);
        spinner.succeed();
    }

    // Add Docker
    if (options.docker) {
        spinner.start("Adding Docker support");
        applyDockerFeature(targetDir);
        spinner.succeed();
    }

    // Add DB
    if (options.db) {
        spinner.start("Adding database support");
        applyDbFeature(targetDir);
        spinner.succeed();
    }

    // Add User Authentication
    if (options.auth) {
        spinner.start("Adding authentication support");
        applyAuthFeature(targetDir);
        spinner.succeed();
    }

    // Add Vitest for testing
    if (options.test) {
        spinner.start("Adding Vitest for testing");
        applyTestFeature(targetDir);
        spinner.succeed();
    }

    // Add Swagger API Documentation
    if (options.docs) {
        spinner.start("Adding Swagger API documentation support");
        applyDocsFeature(targetDir);
        spinner.succeed();
    }

    // Initialize git
    if (!options.noGit) {
        spinner.start("Initializing git");
        execSync("git init", { cwd: targetDir, stdio: "ignore" });
        execSync("git add .", { cwd: targetDir, stdio: "ignore" });
        execSync('git commit -m "Initial commit"', { cwd: targetDir, stdio: "ignore" });
        spinner.succeed();
    }

    // Final instructions
    log("Project created successfully.", "SUCCESS")
    log("Next steps (follow carefully):");
    log(`  • cd ${name}`);
    log("  • pnpm install");
    if (options.db) {
        log("  • pnpm prisma:generate");
    }
    log("  • pnpm dev");
    if (options.test) {
        log("  • pnpm test", "INFO");
    }
    if (options.noGit) {
        log('  • git init && git add . && git commit -m "Initial commit"');
    }
    if (options.docs) {
        log("  • API docs: http://localhost:3000/api/docs");
    }
}
