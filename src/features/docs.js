import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default function applyDocsFeature(targetDir) {
    const docsTemplateDir = path.join(__dirname, "../../templates/docs");

    // Copy docs files
    const configTargetDir = path.join(targetDir, "src", "config");
    const routesTargetDir = path.join(targetDir, "src", "routes");

    fs.ensureDirSync(configTargetDir);
    fs.ensureDirSync(routesTargetDir);

    fs.copySync(
        path.join(docsTemplateDir, "src", "config", "swagger.js"),
        path.join(configTargetDir, "swagger.js")
    );

    fs.copySync(
        path.join(docsTemplateDir, "src", "routes", "docs.js"),
        path.join(routesTargetDir, "docs.js")
    );

    const pkgPath = path.join(targetDir, "package.json");
    const pkgRaw = fs.readFileSync(pkgPath, "utf8");
    const pkg = JSON.parse(pkgRaw);

    // Add Swagger dependencies
    pkg.dependencies = pkg.dependencies || {};
    pkg.dependencies["swagger-ui-express"] = "^5.0.1";
    pkg.dependencies["swagger-jsdoc"] = "^6.2.8";

    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 4));

    const routesIndexPath = path.join(routesTargetDir, "index.js");
    let routesIndex = fs.readFileSync(routesIndexPath, "utf8");

    // Update routes/index.js to import and use docs routes
    if (!routesIndex.includes('./docs.js')) {
        const importLine = 'import { router as docsRouter } from "./docs.js";\n';
        const insertPos = routesIndex.indexOf("const router =");
        routesIndex = routesIndex.slice(0, insertPos) + importLine + routesIndex.slice(insertPos);
    }

    if (!routesIndex.includes('router.use("/docs", docsRouter);')) {
        const marker = "export default router;";
        const insertPos = routesIndex.indexOf(marker);

        if (insertPos !== -1) {
            const before = routesIndex.slice(0, insertPos);
            const after = routesIndex.slice(insertPos);

            routesIndex =
                before + 'router.use("/docs", docsRouter);\n\n' + after;
        }
    }

    fs.writeFileSync(routesIndexPath, routesIndex);
}
