import { expect, test, type Page } from "@playwright/test";
import { expectMessage, openPage, phone, settle } from "./site";

test("About replaces the signature and resets the selection on close", async ({
  page,
}) => {
  await openPage(page, "/#about");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const signature = page.locator(".signature");
  const cube = page.getByRole("button", { name: "ルービックキューブ" });
  const preview = page.locator("main div[data-badge-preview]");
  await settle(page);
  const original = await signature.boundingBox();
  if (!original) throw new Error("Missing signature");
  const content = page.locator(".home-content");
  // Measure in the click task, before a slow frame can finish the transition.
  const clickAndMeasure = () =>
    cube.evaluate((button) => {
      const mark = document.querySelector(".signature");
      if (!(button instanceof HTMLButtonElement) || !mark)
        throw new Error("Missing badge or signature");
      button.click();
      const { x, y, width } = mark.getBoundingClientRect();
      return { x, y, width };
    });
  const leaving = await clickAndMeasure();
  expect(leaving.width).toBeCloseTo(original.width, 0);
  expect(leaving.y).toBeCloseTo(original.y, 0);
  expect(
    await content.evaluate((el) => {
      if (!(el instanceof HTMLElement)) throw new Error("Missing home content");
      return el.offsetHeight - el.clientHeight;
    }),
  ).toBe(0);
  await settle(page);
  await expect(signature).not.toBeInViewport();
  await expect(
    preview.filter({ visible: true }).getByRole("group", {
      name: "ルービックキューブ",
    }),
  ).toBeVisible();
  const bounds = await preview.filter({ visible: true }).boundingBox();
  if (!bounds) throw new Error("Missing badge");
  expect(bounds.x + bounds.width / 2).toBeCloseTo(
    original.x + original.width / 2,
    0,
  );
  expect(bounds.y + bounds.height / 2).toBeCloseTo(
    original.y + original.height / 2,
    0,
  );
  const returning = await clickAndMeasure();
  expect(returning.x).toBeGreaterThan(original.x);
  expect(returning.y).toBeCloseTo(original.y, 0);
  await settle(page);
  await expect(signature).toBeInViewport();
  await expect(preview.filter({ visible: true })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /About/ }).click();
  await expect(cube).toHaveAttribute("aria-pressed", "false");
});

test("keyboard focus opens Health and arrow keys rotate the ring", async ({
  page,
}) => {
  await openPage(page);
  const health = page.getByRole("button", { name: /Readiness/ });
  await page.getByRole("link", { name: /Contact/ }).focus();
  await page.keyboard.press("Tab");
  await expect(health).toBeFocused();
  await expect(health).toHaveCSS("outline-style", "solid");
  await expectMessage(page, "oura");
  const ring = page.locator("#health-info canvas[data-rotatable]");
  await expect(ring).toBeVisible();
  const before = await ring.screenshot();
  await page.keyboard.press("ArrowRight");
  expect((await ring.screenshot()).equals(before)).toBe(false);
  await page.keyboard.press("Escape");
  await expect(health).toBeFocused();
  await expect(page.getByRole("tooltip")).toBeHidden();
  await expectMessage(page, "greeting");
});

// Chromium's touch input exercises native scrolling and touch cancellation.
async function swipe(
  page: Page,
  x: number,
  y: number,
  dy: number,
  cancel = false,
) {
  const session = await page.context().newCDPSession(page);
  try {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (let i = 1; i <= 5; i++) {
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: y + (dy * i) / 5 }],
      });
    }
    await session.send("Input.dispatchTouchEvent", {
      type: cancel ? "touchCancel" : "touchEnd",
      touchPoints: [],
    });
  } finally {
    await session.detach();
  }
}

test.describe("touch", () => {
  test.use({ viewport: phone, hasTouch: true });
  test("cube swipes turn one layer and cancelled swipes leave no history", async ({
    page,
  }) => {
    await openPage(page, "/#about");
    await page.locator('[data-badge="cube"]').tap();
    const cube = page.getByRole("group", { name: "ルービックキューブ" });
    await expect(cube).toHaveAttribute("aria-busy", "false");
    await cube.scrollIntoViewIfNeeded();
    const bounds = await cube.locator("canvas").boundingBox();
    if (!bounds) throw new Error("Missing cube");
    const x = bounds.x + bounds.width * 0.4;
    const y = bounds.y + bounds.height * 0.55;
    const solve = cube.getByRole("button", { name: "解決" });
    const before = await cube.locator("canvas").screenshot();
    const scroll = await page.evaluate(() => window.scrollY);
    await swipe(page, x, y, -70, true);
    await expect(solve).toBeDisabled();
    expect(await cube.locator("canvas").screenshot()).toEqual(before);
    await swipe(page, x, y, 70);
    await expect(solve).toBeEnabled();
    expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
    await solve.tap();
    await expect(solve).toBeDisabled();
    expect(await cube.locator("canvas").screenshot()).toEqual(before);
  });

  test("a swipe around the bricks rotates without toggling playback or scrolling", async ({
    page,
  }) => {
    await openPage(page, "/#about");
    await page.locator('[data-badge="lego"]').tap();
    const story = page.locator("#lego-story");
    await expect(story).not.toHaveAttribute("inert");
    const canvas = story.locator("canvas");
    await expect(canvas).toHaveAttribute("data-printed", "true");
    const bounds = await canvas.boundingBox();
    if (!bounds) throw new Error("Missing story");
    const before = await canvas.screenshot();
    const scroll = await page.evaluate(() => window.scrollY);
    await swipe(page, bounds.x + 10, bounds.y + 16, 65);
    await expect(canvas).toHaveAccessibleName(/を再生$/);
    expect((await canvas.screenshot()).equals(before)).toBe(false);
    expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
    await canvas.tap();
    await expect(canvas).toHaveAccessibleName(/一時停止$/);
  });

  test("About badges expand above their paragraphs and scroll with the text", async ({
    page,
  }) => {
    await openPage(page, "/#about");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const cube = page.getByRole("button", { name: "ルービックキューブ" });
    const preview = page.locator("#about-panel [data-badge-preview]");
    const paragraph = page.locator("p").filter({ has: cube });
    const initial = await paragraph.boundingBox();
    const highlight = await cube.evaluate(
      (button) => getComputedStyle(button).background,
    );
    await cube.tap();
    await settle(page);
    const active = preview.filter({ visible: true });
    await expect(
      active.getByRole("group", { name: "ルービックキューブ" }),
    ).toBeVisible();
    await expect(cube).toHaveCSS("background", highlight);
    const bounds = await active.boundingBox();
    if (!initial || !bounds) throw new Error("Missing badge layout");
    expect(bounds.y).toBeCloseTo(initial.y, 0);
    expect((await paragraph.boundingBox())?.y).toBeCloseTo(
      bounds.y + bounds.height,
      0,
    );
    await page.evaluate(() => {
      window.scrollBy(0, 100);
    });
    expect((await active.boundingBox())?.y).toBeCloseTo(bounds.y - 100, 0);
    await cube.tap();
    await expect(active).toHaveCount(0);
  });
  test("Health supports tapping and dragging the ring", async ({ page }) => {
    await openPage(page);
    await page.getByRole("button", { name: /Readiness/ }).tap();
    await expectMessage(page, "oura");
    const ring = page.locator("#health-info canvas[data-rotatable]");
    await expect(ring).toBeInViewport({ ratio: 1 });
    const bounds = await ring.boundingBox();
    if (!bounds) throw new Error("Ring is not visible");
    const before = await ring.screenshot();
    await swipe(
      page,
      bounds.x + bounds.width / 2,
      bounds.y + bounds.height / 2,
      40,
    );
    expect((await ring.screenshot()).equals(before)).toBe(false);
    await page.touchscreen.tap(50, 500);
    await expectMessage(page, "greeting");
    await expect(page.getByRole("tooltip")).toBeHidden();
  });

  test("Work scrolls independently, cancels an interrupted drag and dismisses on pull", async ({
    page,
  }) => {
    await openPage(page);
    const menu = page.getByRole("button", { name: "Menu" });
    const work = page
      .getByRole("navigation")
      .getByRole("button", { name: /Work/ });
    await menu.tap();
    await work.tap();
    const sheet = page.locator("#work-panel");
    const history = sheet.locator(".work-history");
    await expect(sheet).toHaveCSS("translate", "0px");
    await swipe(page, 180, 600, -180);
    await expect
      .poll(() => history.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(0);
    await expect(sheet).not.toHaveAttribute("inert");
    await swipe(page, 190, 230, 120, true);
    await expect(sheet).toHaveCSS("translate", "0px");
    await expect(sheet).not.toHaveClass(/is-dragging/);
    await swipe(page, 190, 230, 140);
    await expect(sheet).toHaveAttribute("inert");
    await expect(menu).toBeFocused();
    await menu.tap();
    await work.tap();
    await expect(history).toHaveJSProperty("scrollTop", 0);
    await page.getByRole("button", { name: "Workを閉じる" }).tap();
    await expect(menu).toBeFocused();
  });
});
