import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import astro from "eslint-plugin-astro";
import globals from "globals";
import ts from "typescript-eslint";

export default defineConfig(
  globalIgnores([".astro/", ".vercel/", "dist/", "coverage/"]),
  {
    linterOptions: { noInlineConfig: true },
    rules: {
      complexity: ["error", 20],
      eqeqeq: "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
      "prefer-const": "error",
    },
  },
  {
    files: ["**/*.{js,mjs,cjs,ts,tsx,mts,cts,astro}"],
    extends: [js.configs.recommended],
  },
  {
    files: ["*.mjs"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["**/*.{ts,tsx,mts,cts,astro}"],
    extends: [ts.configs.recommended],
    rules: {
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-expect-error": true,
          "ts-ignore": true,
          "ts-nocheck": true,
        },
      ],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
    },
  },
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    // Astro's client scripts are virtual files outside the TS project.
    ignores: ["**/*.astro/**"],
    extends: [ts.configs.recommendedTypeCheckedOnly],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "@typescript-eslint/no-unsafe-type-assertion": "error",
      "@typescript-eslint/no-floating-promises": [
        "error",
        { ignoreVoid: false },
      ],
    },
  },
  {
    files: ["src/data/**/*"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/scripts/**", "**/components/**", "**/pages/**"],
              message: "Keep data independent of the UI.",
            },
          ],
        },
      ],
    },
  },
  astro.configs.recommended,
  astro.configs["jsx-a11y-recommended"],
  {
    files: ["**/*.astro", "**/*.astro/*.ts"],
    rules: {
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" },
      ],
    },
  },
  {
    files: ["**/*.astro"],
    languageOptions: { parserOptions: { parser: ts.parser } },
    rules: { "astro/no-set-html-directive": "error" },
  },
);
