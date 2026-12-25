import { test, expect } from "@playwright/test";
import { openPage } from "./site";

test("phone spacing and navigation switch at their own boundaries", async ({
  page,
}) => {
  await openPage(page);
  const burger = page.getByRole("button", { name: "Menu" });
  for (const width of [760, 761, 969, 970]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator(".card")).toHaveCSS(
      "left",
      width === 760 ? "16px" : "20px",
    );
    await expect(page.locator(".bubble")).toHaveCount(3);
    await expect(page.locator('[data-message="greeting"] .bubble')).toHaveCSS(
      "padding-inline-start",
      width === 760 ? "14px" : "18px",
    );
    const barWidth = await page
      .locator("header")
      .evaluate((bar) => bar.clientWidth);
    expect(barWidth).toBe(width - (width === 760 ? 32 : 40));
    await expect(burger).toBeVisible({ visible: barWidth < 930 });
  }
});

test("Work switches between a sheet and a side panel and resizes the nav container", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1023, height: 900 });
  await openPage(page);
  const panel = page.locator("#work-panel");
  const clock = page.locator("tokyo-clock");
  await expect(clock).toBeHidden();
  await page.getByRole("button", { name: /Work/ }).click();
  await expect(panel).toHaveCSS("height", "675px");
  await expect(panel).toHaveCSS("width", "1023px");
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(clock).toBeVisible();
  await expect(panel).toHaveCSS("height", "900px");
  for (const width of [1024, 1453, 1454]) {
    await page.setViewportSize({ width, height: 900 });
    const compact = width <= 1453;
    await expect(page.locator(".nav")).toHaveCSS(
      "gap",
      compact ? "10px" : "16px",
    );
    await page.locator(".card").evaluate(async (el) => {
      await Promise.all(el.getAnimations().map((a) => a.finished));
    });
    const bounds = await page.evaluate(() => {
      const card = document.querySelector(".card")?.getBoundingClientRect();
      const panel = document
        .querySelector("#work-panel")
        ?.getBoundingClientRect();
      const bar = document.querySelector("header");
      if (!card || !panel || !bar) throw new Error("Missing layout");
      const style = getComputedStyle(bar);
      return {
        gap: panel.left - card.right,
        width: panel.width,
        content:
          bar.getBoundingClientRect().width -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight),
      };
    });
    expect(Math.abs(bounds.gap)).toBeLessThan(0.1);
    expect(bounds.width).toBeCloseTo(width / 3, 1);
    expect(bounds.content <= 925).toBe(compact);
  }
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(page.locator(".nav")).toHaveCSS("gap", "16px");
});
