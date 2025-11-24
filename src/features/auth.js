import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default function applyAuthFeature(targetDir) {
    const authTemplateDir = path.join(__dirname, "../../templates/auth");

    // Add Prisma schema
    const prismaTemplateDir = path.join(__dirname, "../../templates/db/prisma");
    const prismaTargetDir = path.join(targetDir, "prisma");
    const prismaSchemaTargetPath = path.join(prismaTargetDir, "schema.prisma");

    if (!fs.existsSync(prismaSchemaTargetPath)) {
        fs.ensureDirSync(prismaTargetDir);
        fs.copySync(prismaTemplateDir, prismaTargetDir);
    }

    // Copy auth files
    const routesTargetDir = path.join(targetDir, "src", "routes");
    const controllersTargetDir = path.join(targetDir, "src", "controllers");
    const middlewareTargetDir = path.join(targetDir, "src", "middleware");

    fs.ensureDirSync(routesTargetDir);
    fs.ensureDirSync(controllersTargetDir);
    fs.ensureDirSync(middlewareTargetDir);

    fs.copySync(
        path.join(authTemplateDir, "src", "routes", "auth.js"),
        path.join(routesTargetDir, "auth.js")
    );
    fs.copySync(
        path.join(authTemplateDir, "src", "controllers", "authController.js"),
        path.join(controllersTargetDir, "authController.js")
    );
    fs.copySync(
        path.join(authTemplateDir, "src", "middleware", "auth.js"),
        path.join(middlewareTargetDir, "auth.js")
    );

    // Update routes/index.js to import and use auth routes
    const routesIndexPath = path.join(routesTargetDir, "index.js");
    let routesIndex = fs.readFileSync(routesIndexPath, "utf8");

    if (!routesIndex.includes('./auth.js')) {
        const importLine = 'import { router as authRouter } from "./auth.js";\n';
        const insertPos = routesIndex.indexOf("const router =");
        routesIndex = routesIndex.slice(0, insertPos) + importLine + routesIndex.slice(insertPos);
    }

    if (!routesIndex.includes('router.use("/auth", authRouter);')) {
        const marker = "export default router;";
        const insertPos = routesIndex.indexOf(marker);

        if (insertPos !== -1) {
            const before = routesIndex.slice(0, insertPos);
            const after = routesIndex.slice(insertPos);

            routesIndex = `${before}router.use("/auth", authRouter);\n\n${after}`;
        }
    }

    fs.writeFileSync(routesIndexPath, routesIndex);

    // Add bcrypt + JWT dependencies
    const pkgPath = path.join(targetDir, "package.json");
    const pkgRaw = fs.readFileSync(pkgPath, "utf8");
    const pkg = JSON.parse(pkgRaw);

    pkg.dependencies = pkg.dependencies || {};
    pkg.dependencies.bcryptjs = "^2.4.3";
    pkg.dependencies.jsonwebtoken = "^9.0.2";

    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 4));

    // Add JWT_SECRET to .env.example
    const envExamplePath = path.join(targetDir, ".env.example");
    let envExample = "";
    if (fs.existsSync(envExamplePath)) {
        envExample = fs.readFileSync(envExamplePath, "utf8").trimEnd();
        envExample += "\n";
    }

    envExample += 'JWT_SECRET="super-secret-jwt-key"\n';
    fs.writeFileSync(envExamplePath, envExample);
}
