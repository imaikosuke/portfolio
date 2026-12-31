import { test, expect } from "@playwright/test";
import { openPage } from "./site";

// On Home the space for the character survives the short-landscape padding change.
const comingSoonLayouts = [
  { width: 390, height: 844, padding: 12, homeMargin: 183.1 },
  { width: 760, height: 600, padding: 42, homeMargin: 212 },
  { width: 761, height: 600, padding: 22, homeMargin: 198.59 },
  { width: 844, height: 390, padding: 22, homeMargin: 159.3 },
  { width: 940, height: 601, padding: 18, homeMargin: 216.27 },
  { width: 941, height: 601, padding: 22, homeMargin: 42 },
  { width: 1160, height: 1200, padding: 18, homeMargin: 274.4 },
  { width: 1161, height: 1200, padding: 22, homeMargin: 42 },
];

for (const path of ["/", "/about", "/contact"]) {
  test(`ComingSoon spacing on ${path}`, async ({ page }) => {
    await openPage(page, path);
    const main = page.getByRole("main");
    for (const { width, height, padding, homeMargin } of comingSoonLayouts) {
      await page.setViewportSize({ width, height });
      const size = `${String(width)}×${String(height)}`;
      await expect(main, size).toHaveCSS(
        "padding",
        `12px ${String(padding)}px 14px`,
      );
      await expect(main, size).toHaveCSS(
        "margin-bottom",
        path === "/" ? `${String(homeMargin)}px` : "42px",
      );
    }
  });
}

test("the first layout selects the menu before navigation scripts run", async ({
  page,
}) => {
  await page.route("**/*.js", (route) => route.abort());
  for (const width of [390, 844, 969, 970]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await expect(page.locator(".nav__burger")).toBeVisible({
      visible: width < 970,
    });
    await expect(page.locator(".nav__items")).toBeVisible({
      visible: width >= 970,
    });
  }
});

test("direct About reserves the full header before navigation scripts run", async ({
  page,
}) => {
  await page.route("**/*.js", (route) =>
    route.request().url().includes("/home-intro-init.")
      ? route.continue()
      : route.abort(),
  );
  for (const width of [412, 844, 930, 1023]) {
    await page.setViewportSize({ width, height: 823 });
    await page.goto("/#about");
    const header = page.locator("header");
    const article = page.locator("#about-panel article");
    await expect(article).toBeVisible();
    const height = await header.evaluate((element) =>
      Math.round(element.getBoundingClientRect().height),
    );
    expect((await article.boundingBox())?.y).toBe(height + 16);
  }
});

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
    await expect(page.locator(".bubble")).toHaveCount(6);
    await expect(page.locator('[data-message="greeting"] .bubble')).toHaveCSS(
      "padding-inline-start",
      width === 760 ? "14px" : "18px",
    );
    const barWidth = await page
      .locator("header")
      .evaluate((bar) => bar.clientWidth);
    expect(barWidth).toBe(width - (width === 760 ? 32 : 40));
    await expect(burger).toBeVisible({ visible: barWidth < 930 });
    await expect(page.locator("header .pill--dark")).toBeVisible({
      visible: width > 760,
    });
    await expect(page.locator(".footer__links")).toHaveCSS(
      "writing-mode",
      width === 760 ? "vertical-rl" : "horizontal-tb",
    );
  }
});

test("only Work stays open when stacked panels reach desktop width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1023, height: 768 });
  await openPage(page, "/#about+work");
  const about = page.locator("#about-panel");
  const work = page.locator("#work-panel");
  for (const panel of [about, work]) {
    await expect(panel).toBeVisible();
    await expect(panel.locator(".panel-content")).toHaveCSS(
      "scrollbar-width",
      "none",
    );
  }
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page).toHaveURL("/#work");
  await expect(about).toBeHidden();
  await expect(work).toBeVisible();
  await expect(work.locator(".panel-content")).toHaveCSS(
    "scrollbar-width",
    "none",
  );
  await openPage(page, "/#about+work");
  await expect(page).toHaveURL("/#work");
  await expect(about).toBeHidden();
  await expect(work).toBeVisible();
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
    await expect(page.locator(".actions")).toHaveCSS("gap", "12px");
    for (const pill of [
      clock,
      page.locator(".pill--health"),
      page.locator("header .pill--dark"),
    ]) {
      await expect(pill).toHaveCSS("font-size", compact ? "13px" : "14px");
      await expect(pill).toHaveCSS("padding-left", compact ? "10px" : "14px");
    }
    await expect(page.locator("header .pill--dark")).toHaveCSS(
      "padding-right",
      compact ? "10px" : "12px",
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
