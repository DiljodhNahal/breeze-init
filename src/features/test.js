import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default function applyTestFeature(targetDir) {
    const testTemplateDir = path.join(__dirname, "../../templates/test");
    const testTargetDir = path.join(targetDir, "src", "test");

    fs.ensureDirSync(testTargetDir);
    fs.copySync(testTemplateDir, testTargetDir);

    const pkgPath = path.join(targetDir, "package.json");
    const pkgRaw = fs.readFileSync(pkgPath, "utf8");
    const pkg = JSON.parse(pkgRaw);

    // Add Vitest to devDependencies
    pkg.devDependencies = pkg.devDependencies || {};
    pkg.devDependencies.vitest = "^2.1.3";

    // Add test scripts to package.json
    pkg.scripts = pkg.scripts || {};
    pkg.scripts.test = "vitest";

    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 4));
}