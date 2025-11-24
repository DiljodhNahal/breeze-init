import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default function applyLintFeature(targetDir) {
    const lintTemplateDir = path.join(__dirname, "../../templates/lint");
    fs.copySync(lintTemplateDir, targetDir);

    const pkgPath = path.join(targetDir, "package.json");
    const pkgRaw = fs.readFileSync(pkgPath, "utf8");
    const pkg = JSON.parse(pkgRaw);

    // Add eslint and prettier to devDependencies
    pkg.devDependencies = pkg.devDependencies || {};
    pkg.devDependencies.eslint = "^9.0.0";
    pkg.devDependencies["@eslint/js"] = "^9.0.0";
    pkg.devDependencies.prettier = "^3.0.0";
    pkg.devDependencies.globals = "^16.0.0";

    // Add lint scripts to package.json
    pkg.scripts = pkg.scripts || {};
    pkg.scripts.lint = "eslint .";
    pkg.scripts["lint:fix"] = "eslint . --fix";
    pkg.scripts.format = "prettier --write .";

    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 4));
}