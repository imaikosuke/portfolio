import { globSync } from "node:fs";
import { test, expect, type Response } from "@playwright/test";
import { openPage, phone, settle } from "./site";

// Derive routes from Astro's output, including pages generated with getStaticPaths.
const paths = globSync("**/index.html", { cwd: "dist" }).map(
  (file) => "/" + file.replace(/\/?index\.html$/, ""),
);

test.describe("static HTML", () => {
  test.use({ javaScriptEnabled: false });

  test("all routes expose unique metadata and crawlable content without JavaScript", async ({
    page,
  }) => {
    expect(paths).toContain("/");
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const path of paths) {
      await test.step(path, async () => {
        const response = await page.goto(path);
        expect(response?.ok()).toBe(true);
        await expect(page.locator("html")).toHaveAttribute("lang", /\S/);
        await expect(page.locator("head title")).toHaveCount(1);
        await expect(
          page.locator('head meta[name="viewport"]'),
        ).toHaveAttribute("content", /width=device-width/);
        const description = page.locator('head meta[name="description"]');
        await expect(description).toHaveAttribute("content", /\S/);
        const title = (await page.title()).trim();
        expect(title).toMatch(/\S/);
        const content = (await description.getAttribute("content"))?.trim();
        if (!content) throw new Error("Missing description");
        expect(titles.has(title), title).toBe(false);
        expect(descriptions.has(content), content).toBe(false);
        titles.add(title);
        descriptions.add(content);
        await expect(
          page.locator('head link[rel="canonical"]'),
        ).toHaveAttribute("href", "https://imaikosuke.dev" + path);
        await expect(
          page.locator(
            'meta:is([name="robots" i],[name="googlebot" i]):is([content*="noindex" i],[content*="none" i])',
          ),
        ).toHaveCount(0);
        await expect(page.locator("main")).toHaveCount(1);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator("main h1")).toHaveText(/\S/);
        await expect(page.locator("main h1")).toBeVisible();
        const invalid = await page
          .locator("img, video, iframe")
          .evaluateAll((elements) =>
            elements
              .filter((element) =>
                ["width", "height"].some(
                  (key) => !/^[1-9]\d*$/.test(element.getAttribute(key) ?? ""),
                ),
              )
              .map((element) => element.outerHTML),
          );
        expect(invalid).toEqual([]);
        await expect(
          page.locator("img:not([alt]), img[loading=lazy][fetchpriority=high]"),
        ).toHaveCount(0);
        const priority = page.locator("img[fetchpriority=high]");
        expect(await priority.count()).toBeLessThanOrEqual(1);
        if (path === "/")
          await expect(page.locator(".greeting img")).toHaveAttribute(
            "fetchpriority",
            "high",
          );
        await expect(page.locator("script:not([type=module])")).toHaveCount(
          path === "/" ? 1 : 0,
        );
        if (path === "/")
          await expect(
            page.locator("script:not([type=module])"),
          ).toHaveAttribute("src", /^\/_astro\/home-intro-init\.[\w-]+\.js$/);
      });
    }
  });
});

async function bodyBytes(
  responses: Response[],
  type: "script" | "image" | "font",
) {
  const matches = responses.filter(
    (response) => response.request().resourceType() === type && response.ok(),
  );
  const sizes = await Promise.all(
    matches.map(async (response) => (await response.body()).byteLength),
  );
  return sizes.reduce((sum, size) => sum + size, 0);
}

for (const viewport of [phone, { width: 1440, height: 900 }]) {
  test.describe(`initial load at ${String(viewport.width)}px`, () => {
    test.use({ viewport });
    for (const path of [...paths, "/#about"]) {
      test(`resource and layout budgets on ${path}`, async ({ page }) => {
        // A new context per route avoids undercounting cached resources.
        const responses: Response[] = [];
        page.on("response", (response) => {
          responses.push(response);
        });
        await openPage(page, path);
        await settle(page);
        const shifts = await page.evaluate(() => {
          // Sum unexpected shifts through first render, including font loading.
          return new Promise<number>((resolve) => {
            let total = 0;
            function collect(entries: PerformanceEntry[]) {
              for (const entry of entries) {
                if (
                  "hadRecentInput" in entry &&
                  !entry.hadRecentInput &&
                  "value" in entry &&
                  typeof entry.value === "number"
                )
                  total += entry.value;
              }
            }
            const observer = new PerformanceObserver((list) => {
              collect(list.getEntries());
            });
            observer.observe({ type: "layout-shift", buffered: true });
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                collect(observer.takeRecords());
                observer.disconnect();
                resolve(total);
              });
            });
          });
        });
        const js = await bodyBytes(responses, "script");
        const images = await bodyBytes(responses, "image");
        expect(js).toBeGreaterThan(0);
        expect(js).toBeLessThanOrEqual(40 * 1024);
        expect(images).toBeLessThanOrEqual(80 * 1024);
        if (path === "/") {
          // Closed panels and the health tooltip should not load Japanese fonts.
          expect(await bodyBytes(responses, "font")).toBeLessThanOrEqual(
            80 * 1024,
          );
          const character = await page
            .locator(".greeting img")
            .evaluate((image) => {
              if (!(image instanceof HTMLImageElement))
                throw new Error("Missing character");
              return image.currentSrc;
            });
          expect(character).toMatch(/\.webp$/);
          if (viewport === phone) expect(images).toBeLessThanOrEqual(16 * 1024);
        }
        expect(shifts).toBeLessThanOrEqual(0.1);
      });
    }
  });
}
