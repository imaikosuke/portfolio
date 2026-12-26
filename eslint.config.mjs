import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import astro from "eslint-plugin-astro";
import globals from "globals";
import ts from "typescript-eslint";
import { documentHead, media, pageMetadata, scripts } from "./lint/astro.ts";
import { listeners } from "./lint/listeners.ts";

const uiModules = "(?:^|/)(?:components|layouts|pages|scripts)(?:/|$)";
const renderers = {
  regex: "(?:^three(?:/|$)|(?:^|/)(?:oura-ring|character)(?:/|\\.|$))",
  allowTypeImports: true,
  message: "Load the 3D renderer with import() when needed.",
};

export default defineConfig(
  globalIgnores([".astro/", "dist/", "coverage/"]),
  {
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: "error",
    },
    plugins: {
      portfolio: {
        rules: {
          media,
          scripts,
          listeners,
          "page-metadata": pageMetadata,
          "document-head": documentHead,
        },
      },
    },
    rules: {
      "array-callback-return": "error",
      complexity: ["error", 20],
      eqeqeq: "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
      "no-constructor-return": "error",
      "no-eval": "error",
      "no-extend-native": "error",
      "no-implicit-coercion": "error",
      "no-new-func": "error",
      "no-promise-executor-return": "error",
      "no-proto": "error",
      "no-return-assign": "error",
      "no-self-compare": "error",
      "no-template-curly-in-string": "error",
      "no-unmodified-loop-condition": "error",
      "no-unreachable-loop": "error",
      "no-unsafe-optional-chaining": [
        "error",
        { disallowArithmeticOperators: true },
      ],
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
    files: ["**/*.{ts,tsx,mts,cts,astro}", "src/**/*.{js,mjs,cjs}"],
    extends: [ts.configs.strict],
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
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" },
      ],
      "@typescript-eslint/no-non-null-assertion": "error",
    },
  },
  {
    files: ["**/*.{ts,tsx,mts,cts}", "src/**/*.{js,mjs,cjs}"],
    // Virtual client scripts cannot use projectService. portfolio/scripts
    // requires bundled TypeScript entry points instead.
    ignores: ["**/*.astro/**"],
    extends: [ts.configs.strictTypeCheckedOnly],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "@typescript-eslint/no-unsafe-type-assertion": "error",
      "@typescript-eslint/no-floating-promises": [
        "error",
        { ignoreVoid: false, checkThenables: true },
      ],
      "@typescript-eslint/switch-exhaustiveness-check": "error",
    },
  },
  {
    files: ["src/data/**/*"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { regex: uiModules, message: "Keep data independent of the UI." },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: "ImportExpression",
          message:
            "Use static imports so dependencies of src/data can be checked.",
        },
      ],
      "no-restricted-globals": [
        "error",
        {
          globals: [
            "document",
            "window",
            "localStorage",
            "sessionStorage",
            "matchMedia",
            "requestAnimationFrame",
          ],
          checkGlobalObject: true,
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx,cts,mts,js,cjs,mjs,astro}"],
    ignores: [
      "src/scripts/{character,oura-ring}.ts",
      "src/scripts/{character,oura-ring}/**",
    ],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        { patterns: [renderers] },
      ],
    },
  },
  {
    files: ["src/{scripts,utils}/**/*"],
    rules: {
      "portfolio/listeners": "error",
      "no-restricted-globals": [
        "error",
        {
          globals: ["XMLHttpRequest", "alert", "confirm", "prompt"],
          checkGlobalObject: true,
        },
      ],
      "no-restricted-properties": [
        "error",
        { property: "innerHTML", message: "Use textContent or DOM nodes." },
        { property: "outerHTML", message: "Use DOM nodes." },
        { property: "insertAdjacentHTML", message: "Use DOM nodes." },
        { object: "document", property: "write" },
        { object: "document", property: "writeln" },
      ],
    },
  },
  astro.configs.recommended,
  astro.configs["jsx-a11y-strict"],
  {
    files: ["**/*.astro"],
    languageOptions: { parserOptions: { parser: ts.parser } },
    rules: {
      "astro/no-set-html-directive": "error",
      "astro/jsx-a11y/anchor-ambiguous-text": "error",
      "astro/no-unsafe-inline-scripts": "error",
      "astro/valid-compile": "error",
      "portfolio/media": "error",
      "portfolio/scripts": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector:
            'JSXNamespacedName[namespace.name="client"][name.name=/^(load|only)$/]',
          message:
            "Render HTML on the server. Use client:visible, client:idle or client:media for deferred hydration.",
        },
      ],
    },
  },
  {
    files: ["src/pages/**/*.astro"],
    rules: { "portfolio/page-metadata": "error" },
  },
  {
    files: ["src/layouts/SiteLayout.astro"],
    rules: { "portfolio/document-head": "error" },
  },
);
