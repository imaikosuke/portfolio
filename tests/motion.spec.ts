import { test, expect } from "@playwright/test";
import { expectMessage, openPage, phone } from "./site";

test.use({ contextOptions: { reducedMotion: "no-preference" } });

test("home animates the character, greeting and signature in order; client navigation only replays the greeting", async ({
  page,
}) => {
  // Capture even short phases which can pass between Playwright assertions.
  await page.addInitScript(() => {
    new MutationObserver((records) => {
      for (const record of records) {
        if (record.attributeName && record.oldValue)
          performance.mark(record.attributeName + "-" + record.oldValue);
      }
    }).observe(document, {
      attributes: true,
      subtree: true,
      attributeOldValue: true,
      attributeFilter: ["data-home-intro", "data-home-greeting"],
    });
  });
  await openPage(page);
  const root = page.locator("html");
  const heading = page.locator("main h1");
  await expect(root).toHaveAttribute("data-home-intro", "writing");
  await expect(heading).toBeVisible();
  await expect(page.locator(".signature")).toBeVisible();
  await expect(page.locator(".signature")).toHaveCSS("width", "480px");
  await expect(page.locator("header")).toBeHidden();
  await expect(page.locator("footer")).toBeHidden();
  await expectMessage(page, "greeting");
  await expect(root).not.toHaveAttribute("data-home-intro");
  await expect(heading).toBeVisible();
  await expect(page.locator("header")).toBeVisible();
  await expect(page.locator("footer")).toBeVisible();
  await expect(page.locator(".signature")).toHaveCSS("width", "540px");
  await expect(page.locator(".nav__logo")).toHaveText("imaikosuke.dev");
  const logoType = await page.locator(".nav__logo").evaluate((logo) => {
    const home = document.querySelector('.nav__item[href="/"]');
    if (!(home instanceof HTMLElement)) throw new Error("Missing Home link");
    const logoStyle = getComputedStyle(logo);
    const homeStyle = getComputedStyle(home);
    return {
      logo: [logoStyle.fontFamily, logoStyle.fontSize, logoStyle.fontWeight],
      home: [homeStyle.fontFamily, homeStyle.fontSize, homeStyle.fontWeight],
    };
  });
  expect(logoType.logo).toEqual(logoType.home);
  const phases = () =>
    page.evaluate(() =>
      performance
        .getEntriesByType("mark")
        .map((entry) => entry.name)
        .filter((name) => name.startsWith("data-home-")),
    );
  const intro = ["pending", "entering", "greeting", "writing", "settling"].map(
    (phase) => "data-home-intro-" + phase,
  );
  expect(await phases()).toEqual(intro);
  await page.locator('.nav__items a[href="/"]').click();
  await expect(page.locator("header")).toHaveAttribute("data-nav-ready", "1");
  const stayed = await page.evaluate(async () => {
    const until = performance.now() + 1000;
    while (performance.now() < until) {
      const image = document.querySelector(".greeting img");
      const bubble = document.querySelector(".bubble-wrap");
      if (!(image instanceof HTMLElement) || !(bubble instanceof HTMLElement))
        return false;
      const imageStyle = getComputedStyle(image);
      const bubbleStyle = getComputedStyle(bubble);
      if (
        imageStyle.transform !== "none" ||
        imageStyle.visibility === "hidden" ||
        bubbleStyle.visibility === "hidden" ||
        bubbleStyle.transform !== "none" ||
        document.documentElement.dataset.homeGreeting
      )
        return false;
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
    }
    return true;
  });
  expect(stayed).toBe(true);
  expect(await phases()).toEqual(intro);
  for (const path of ["/about", "/contact", "/"]) {
    await page.locator(`.nav__items a[href="${path}"]`).click();
    await expect(page.locator(".nav__items [aria-current]")).toHaveAttribute(
      "href",
      path,
    );
    await expect(page.locator(".greeting")).toHaveCount(path === "/" ? 1 : 0);
  }
  await expect(root).not.toHaveAttribute("data-home-greeting");
  await expectMessage(page, "greeting");
  // Returning to Home must restore its route-specific stylesheet as well as the markup.
  await expect(page.locator(".greeting")).toHaveCSS("position", "fixed");
  await expect(page.locator('[data-message="greeting"] .bubble')).toHaveCSS(
    "padding",
    "14px 18px",
  );
  expect(await phases()).toEqual([
    ...intro,
    "data-home-greeting-pending",
    "data-home-greeting-entering",
    "data-home-greeting-greeting",
  ]);
  await page.goBack();
  await expect(page.locator(".nav__items [aria-current]")).toHaveAttribute(
    "href",
    "/contact",
  );
  await expect(page.locator(".greeting")).toHaveCount(0);
});

test("RollText follows pointer hover and keyboard focus on the parent link", async ({
  page,
}) => {
  await openPage(page, "/about");
  const about = page.getByRole("link", { name: /About/ });
  const blog = page.getByRole("link", { name: "Read Blog" });
  const firstLetter = ".roll__a > span:first-child";
  await about.hover();
  await expect(about.locator(firstLetter)).toHaveCSS(
    "transform",
    "matrix(1, 0, 0, 1, 0, -17.5)",
  );
  await page.mouse.move(500, 300);
  await page.getByRole("link", { name: /Contact/ }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(blog).toBeFocused();
  await expect(blog.locator(firstLetter)).toHaveCSS(
    "transform",
    "matrix(1, 0, 0, 1, 0, -17.5)",
  );
  await expect(about.locator(firstLetter)).toHaveCSS("transform", "none");
});

test("Work and the card move together without resizing the background", async ({
  page,
}) => {
  await openPage(page, "/about");
  const pixels = page.locator(".bg-pixels");
  await expect(pixels).toHaveCSS("width", "1400px");
  await expect(page.locator(".card")).toHaveAttribute("data-bg-ready", "1");
  await page.mouse.click(500, 300);
  await expect
    .poll(() =>
      pixels.evaluate((canvas) => {
        if (!(canvas instanceof HTMLCanvasElement))
          throw new Error("Missing canvas");
        const region = canvas
          .getContext("2d")
          ?.getImageData(360, 160, 240, 240);
        return region?.data.some((value) => value !== 0);
      }),
    )
    .toBe(true);
  await page.getByRole("button", { name: /Work/ }).click();
  await page.waitForFunction(() => {
    const panel = document
      .querySelector("#work-panel")
      ?.getBoundingClientRect();
    const card = document.querySelector(".card")?.getBoundingClientRect();
    return (
      panel &&
      card &&
      panel.left > 970 &&
      panel.left < 1410 &&
      Math.abs(panel.left - card.right) < 1
    );
  });
  await expect(page.locator(".card")).toHaveCSS("right", "480px");
  await expect(pixels).toHaveCSS("width", "1400px");
  await page.keyboard.press("Escape");
  await expect(page.locator("#work-panel")).toBeHidden();
  await expect(page.locator(".card")).toHaveCSS("right", "20px");
});

test.describe("mobile focus", () => {
  test.use({ viewport: phone, hasTouch: true });
  test("opening Work focuses close and Escape returns focus to Menu", async ({
    page,
  }) => {
    await openPage(page, "/about");
    const menu = page.getByRole("button", { name: "Menu" });
    await menu.tap();
    await page.getByRole("button", { name: /Work/ }).tap();
    await expect(
      page.getByRole("button", { name: "Workを閉じる" }),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
  });
});
