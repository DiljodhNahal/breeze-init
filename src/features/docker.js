import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default function applyDockerFeature(targetDir) {
    const dockerTemplateDir = path.join(__dirname, "../../templates/docker");
    fs.copySync(dockerTemplateDir, targetDir);

    const pkgPath = path.join(targetDir, "package.json");
    const pkgRaw = fs.readFileSync(pkgPath, "utf8");
    const pkg = JSON.parse(pkgRaw);

    // Add Docker scripts to package.json
    pkg.scripts = pkg.scripts || {};
    pkg.scripts["docker:build"] = "docker build -t breeze-app .";
    pkg.scripts["docker:run"] = "docker run --env-file .env -p 3000:3000 breeze-app";
    pkg.scripts["docker:up"] = "docker compose up --build";

    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 4));
}