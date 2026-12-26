import { test, expect } from "@playwright/test";
import { expectMessage, openPage, phone, settle } from "./site";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-05-11T03:34:56Z"));
});

for (const viewport of [
  phone,
  { width: 844, height: 390 },
  { width: 1440, height: 900 },
]) {
  test.describe(`${String(viewport.width)}×${String(viewport.height)}`, () => {
    test.use({ viewport, hasTouch: viewport.width < 1024 });
    for (const path of ["/", "/about", "/contact"]) {
      test(path, async ({ page }) => {
        await openPage(page, path);
        await settle(page);
        if (path === "/") {
          await expect(page.locator(".card")).not.toHaveAttribute(
            "data-bg-ready",
          );
          await expect(page.locator("html")).not.toHaveAttribute(
            "data-home-intro",
          );
          await expectMessage(page, "greeting");
        }
        await expect(page).toHaveScreenshot(
          `${path.slice(1) || "home"}-${String(viewport.width)}.png`,
        );
      });
    }
  });
}

test("Work previews hide the previous image until the next one decodes", async ({
  page,
}) => {
  await page.route("**/work/dmm.webp", (route) =>
    route.fulfill({ path: "public/work/dmm.webp" }),
  );
  // Hold the second response so the stale-image check is independent of network speed.
  const second = Promise.withResolvers<undefined>();
  await page.route("**/work/monopo.webp", async (route) => {
    await second.promise;
    await route.fulfill({ path: "public/work/monopo.webp" });
  });
  await openPage(page);
  await page.getByRole("button", { name: /Work/ }).click();
  const preview = page.locator("#work-panel .preview");
  await page.getByRole("link", { name: /DMM/ }).hover();
  await expect(preview).toHaveCSS("opacity", "1");
  await expect(preview).toHaveText("dmm-corp.com");
  await settle(page);
  await expect(page).toHaveScreenshot("work-preview.png");
  try {
    await Promise.all([
      page.waitForRequest("**/work/monopo.webp"),
      page.getByRole("link", { name: /monopo/ }).hover(),
    ]);
    await expect(preview).toHaveCSS("opacity", "0");
  } finally {
    second.resolve(undefined);
  }
  await expect(preview).toHaveText("monopo.co.jp");
  await expect(preview).toHaveCSS("opacity", "1");
});

test("Health takes priority over Work until the pointer leaves", async ({
  page,
}) => {
  await openPage(page);
  const work = page.getByRole("button", { name: /Work/ });
  await work.click();
  await expectMessage(page, "work");
  await page.getByRole("button", { name: /Readiness/ }).hover();
  await expectMessage(page, "oura");
  await expect(work).toHaveAttribute("aria-expanded", "true");
  const ring = page.locator("#health-info canvas");
  await expect(ring).toBeVisible();
  await settle(page);
  await expect(page).toHaveScreenshot("work-health.png", { mask: [ring] });
  await page.mouse.move(400, 500);
  await expectMessage(page, "work");
  await page.keyboard.press("Escape");
  await expect(work).toBeFocused();
  await expectMessage(page, "greeting");
});

test.describe("touch", () => {
  test.use({ viewport: phone, hasTouch: true });
  test("menu and Work sheet", async ({ page }) => {
    await openPage(page);
    await settle(page);
    const menu = page.getByRole("button", { name: "Menu" });
    await menu.tap();
    await settle(page);
    await expect(page).toHaveScreenshot("menu.png");
    await page.getByRole("button", { name: /Work/ }).tap();
    await expect(
      page.getByRole("button", { name: "Workを閉じる" }),
    ).toBeVisible();
    await settle(page);
    await expect(page).toHaveScreenshot("sheet.png");
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
  });
});
