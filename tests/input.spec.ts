import { expect, test, type Page } from "@playwright/test";
import { expectMessage, openPage, phone } from "./site";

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
