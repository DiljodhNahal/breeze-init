import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default function applyDbFeature(targetDir) {
    const dbTemplateDir = path.join(__dirname, "../../templates/db");
    const dbSrcTemplateDir = path.join(dbTemplateDir, "src", "db");

    const dbSrcTargetDir = path.join(targetDir, "src", "db");

    fs.ensureDirSync(dbSrcTargetDir);
    fs.copySync(dbSrcTemplateDir, dbSrcTargetDir);

    const pkgPath = path.join(targetDir, "package.json");
    const pkgRaw = fs.readFileSync(pkgPath, "utf8");
    const pkg = JSON.parse(pkgRaw);

    // Add Prisma to dependencies and scripts
    pkg.dependencies = pkg.dependencies || {};
    pkg.dependencies["@prisma/client"] = "^5.22.0";

    pkg.devDependencies = pkg.devDependencies || {};
    pkg.devDependencies.prisma = "^5.22.0";

    // Add Prisma scripts to package.json
    pkg.scripts = pkg.scripts || {};
    pkg.scripts["prisma:generate"] = "prisma generate";
    pkg.scripts["prisma:migrate"] = "prisma migrate dev";
    pkg.scripts["db:push"] = "prisma db push";

    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 4));

    // Add database URL to .env.example
    const envExamplePath = path.join(targetDir, ".env.example");
    let envExample = "";
    if (fs.existsSync(envExamplePath)) {
        envExample = fs.readFileSync(envExamplePath, "utf8").trimEnd();
        envExample += "\n";
    }

    envExample += 'DATABASE_URL="postgresql://user:password@localhost:5432/breeze_app?schema=public"\n';
    fs.writeFileSync(envExamplePath, envExample);
}
