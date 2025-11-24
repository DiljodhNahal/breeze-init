// @ts-check

import eslint from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";

export default defineConfig([
    eslint.configs.recommended,

    {
        files: ["**/*.{js,mjs,cjs,ts}"],
        ignores: ["node_modules/", "dist/", "templates/"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: { ...globals.node }
        },
        rules: {
            "no-unused-vars": ["error", { argsIgnorePattern: "^_" }]
        }
    },
]);
