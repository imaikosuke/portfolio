import assert from "node:assert/strict";
import { test } from "node:test";
import { ESLint } from "eslint";

// Run the real flat config, including Astro's processor and TS projectService.
// lintText overlays existing paths in memory so no fixture enters the build.
const eslint = new ESLint();
const component = "src/components/Health.astro";
const page = "src/pages/index.astro";
const script = "src/scripts/site.ts";
const data = "src/data/site.ts";

async function check(filePath: string, code: string, expected?: string) {
  const [result] = await eslint.lintText(code, { filePath });
  assert.ok(result);
  const messages = result.messages;
  const details = JSON.stringify(messages);
  assert.equal(result.fatalErrorCount, 0, details);
  if (expected)
    assert.ok(
      messages.some(
        ({ ruleId, severity }) => ruleId === expected && severity === 2,
      ),
      details,
    );
  else assert.deepEqual(messages, []);
}

await test("reserve space for media and protect priority requests", async () => {
  await check(
    component,
    '<img alt="" width={120} height="90" fetchpriority="high" />',
  );
  for (const tag of [
    '<img alt="" />',
    '<img alt="" width={-1} height="90" />',
    '<img alt="" width={0} height="90" />',
    '<img alt="" width="90" height="90" loading={"lazy"} fetchpriority="high" />',
    '<iframe title="video" width="640" height="360"></iframe>',
    '<video width="640" height="360" preload="auto"></video>',
  ])
    await check(component, tag, "portfolio/media");
  await check(
    component,
    '<img width="90" height="90" />',
    "astro/jsx-a11y/alt-text",
  );
});

await test("bundle browser code and defer hydration", async () => {
  await check(component, '<script src="../scripts/health.ts"></script>');
  for (const code of [
    '<script>fetch("/");</script>',
    '<script src="../data/site.ts"></script>',
    '<script is:inline src="/blocking.js"></script>',
    '<script src="https://example.com/widget.js"></script>',
  ])
    await check(component, code, "portfolio/scripts");
  for (const directive of ["load", "only"])
    await check(
      component,
      `<Widget client:${directive} />`,
      "no-restricted-syntax",
    );
});

await test("require page metadata before rendering", async () => {
  await check(
    page,
    '---\nimport SiteLayout from "../layouts/SiteLayout.astro";\n---\n<SiteLayout title="Home" description="Profile" />',
  );
  for (const code of [
    "<main />",
    '<SiteLayout title="Home" />',
    '<SiteLayout title={" "} description="Profile" />',
  ])
    await check(page, code, "portfolio/page-metadata");
});

await test("clean up global listeners and choose touch behavior explicitly", async () => {
  await check(
    script,
    'export function mount(signal: AbortSignal) { window.addEventListener("resize", () => {}, {signal}); }',
  );
  await check(
    script,
    'document.addEventListener("astro:before-swap", () => {}, {once:true});',
  );
  for (const code of [
    'addEventListener("resize", () => {});',
    'window.addEventListener("scroll", () => {}, {once:false});',
    'document.body.addEventListener("touchmove", () => {});',
    'export function mount() { document.addEventListener("astro:page-load", () => {}); }',
  ])
    await check(script, code, "portfolio/listeners");
});

await test("isolate data and keep Three.js out of the initial graph", async () => {
  await check(data, 'import "../scripts/site";', "no-restricted-imports");
  await check(
    data,
    'export const load = () => import("../layouts/SiteLayout.astro");',
    "no-restricted-syntax",
  );
  await check(
    data,
    "export const page = globalThis.document.title;",
    "no-restricted-globals",
  );
  for (const name of [
    "three",
    "three/addons/controls/OrbitControls.js",
    "./oura-ring",
    "./character",
  ])
    await check(
      script,
      `import "${name}";`,
      "@typescript-eslint/no-restricted-imports",
    );
  await check(
    script,
    'import type { createRing } from "./oura-ring"; export type Ring = ReturnType<typeof createRing>; export const load = () => import("./oura-ring");',
  );
});

await test("catch unsafe TS shortcuts and rejected promises", async () => {
  await check(
    script,
    "void Promise.resolve();",
    "@typescript-eslint/no-floating-promises",
  );
  await check(
    script,
    'export const value = "x" as string;',
    "@typescript-eslint/consistent-type-assertions",
  );
  await check(
    script,
    'Promise.reject("error").catch(() => {});',
    "@typescript-eslint/prefer-promise-reject-errors",
  );
  await check(
    script,
    'export const load = () => fetch("/").catch(error => error);',
    "@typescript-eslint/use-unknown-in-catch-callback-variable",
  );
});

await test("keep the canonical and metadata in the shared document head", async () => {
  const layout = "src/layouts/SiteLayout.astro";
  const canonical = '<link rel="canonical" href="https://imaikosuke.dev/" />';
  const head = `<head><title>Home</title><meta name="description" content="Home" /><meta name="viewport" content="width=device-width" />${canonical}</head>`;
  await check(layout, head);
  for (const html of [
    head.replace(canonical, ""),
    head.replace(canonical, canonical + canonical),
    "<body />",
  ])
    await check(layout, html, "portfolio/document-head");
});
