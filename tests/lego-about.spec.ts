import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectMessage, openPage, phone, settle } from "./site";

async function freeze(page: Page) {
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
}

async function boundsOf(element: Locator) {
  const bounds = await element.boundingBox();
  if (!bounds) throw new Error("Missing element bounds");
  return bounds;
}

test("About switches between the brick story and the cube and resets on close", async ({
  page,
}) => {
  await openPage(page, "/#about");
  const badge = page.getByRole("button", { name: "レゴ", exact: true });
  const cube = page.getByRole("button", { name: "ルービックキューブ" });
  const story = page.locator("main #lego-story");
  const canvas = story.locator("canvas");
  await expect(story).toBeHidden();
  await badge.click();
  await expect(badge).toHaveAttribute("aria-pressed", "true");
  await expectMessage(page, "lego");
  await expect(story.locator("button, input, [data-player]")).toHaveCount(0);
  await expect(story).not.toHaveAttribute("inert");
  await expect(canvas).toHaveAccessibleName("レゴのアニメーションを再生");
  await canvas.click();
  await expect(canvas).toHaveAccessibleName(/一時停止$/);
  await cube.click();
  await expect(story).toBeHidden();
  await expect(badge).toHaveAttribute("aria-pressed", "false");
  await expectMessage(page, "cube");
  await badge.click();
  await expect(cube).toHaveAttribute("aria-pressed", "false");
  await expect(story).not.toHaveAttribute("inert");
  await expect(canvas).toHaveAccessibleName("レゴのアニメーションを再生");
  await canvas.click();
  await expect(canvas).toHaveAccessibleName(/一時停止$/);
  await page.keyboard.press("Escape");
  await expect(story).toBeHidden();
  await expectMessage(page, "greeting");
  await page.getByRole("button", { name: /About/ }).click();
  await expect(badge).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".signature")).toBeVisible();
});

test("clicking the model toggles playback and replays from the original box after completion", async ({
  page,
}) => {
  await page.clock.install();
  await openPage(page, "/#about");
  await page.locator('[data-badge="lego"]').click();
  const story = page.locator("#lego-story");
  const canvas = story.locator("canvas");
  const chapter = story.locator("[data-chapter]");
  await expect(story).not.toHaveAttribute("inert");
  await expect(canvas).toHaveAttribute("data-printed", "true");
  await freeze(page);
  // Keep the keyboard focus outline out of comparisons with pointer gestures.
  const image = async () => {
    await canvas.blur();
    return canvas.screenshot();
  };
  const box = await image();
  await canvas.click({ position: { x: 8, y: 8 } });
  await expect(canvas).toHaveAccessibleName(/を再生$/);
  await canvas.click();
  await page.clock.fastForward(20);
  await page.clock.fastForward(8000);
  await expect(chapter).toHaveText("飛行機");
  await canvas.click();
  await expect(canvas).toHaveAccessibleName(/を再生$/);
  const plane = await image();
  expect(plane.equals(box)).toBe(false);
  await page.clock.fastForward(5000);
  expect((await image()).equals(plane)).toBe(true);
  const { x, y, width, height } = await boundsOf(canvas);
  await page.mouse.move(x + 10, y + 10);
  await page.mouse.down();
  await page.mouse.move(x + 110, y + 64, { steps: 3 });
  await page.mouse.up();
  expect((await image()).equals(plane)).toBe(false);
  await expect(canvas).toHaveAccessibleName(/を再生$/);
  await canvas.press("Home");
  expect((await image()).equals(plane)).toBe(true);
  await canvas.click();
  await page.clock.fastForward(20);
  await page.clock.fastForward(5500);
  await expect(chapter).toHaveText("組み替え");
  await page.clock.fastForward(3500);
  await expect(chapter).toHaveText("ロボット");
  await expect(canvas).toHaveAccessibleName(/もう一度再生$/);
  const robot = await image();
  expect(robot.equals(plane)).toBe(false);
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 + 120, y + height / 2, { steps: 3 });
  await page.mouse.up();
  await expect(canvas).toHaveAccessibleName(/もう一度再生$/);
  expect((await image()).equals(robot)).toBe(false);
  await canvas.click();
  await expect(chapter).toHaveText("開封");
  await expect(canvas).toHaveAccessibleName(/一時停止$/);
  await canvas.press("Space");
  expect((await image()).equals(box)).toBe(true);
  await canvas.press("Enter");
  await expect(canvas).toHaveAccessibleName(/一時停止$/);
});

test("the brick scene clears the speech bubble on narrow desktops", async ({
  page,
}) => {
  await openPage(page, "/#about");
  await page.locator('[data-badge="lego"]').click();
  const canvas = page.locator("#lego-story canvas");
  const bubble = page.locator('[data-message="lego"] .bubble');
  for (const width of [1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await settle(page);
    await expect(canvas).toBeInViewport({ ratio: 1 });
    const bounds = await boundsOf(canvas);
    const message = await boundsOf(bubble);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(message.y);
  }
});

test.describe("touch", () => {
  test.use({ viewport: phone, hasTouch: true });
  test("the inline animation only advances in view and survives moving to desktop", async ({
    page,
  }) => {
    await page.clock.install();
    await openPage(page, "/#about");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await freeze(page);
    const badge = page.getByRole("button", { name: "レゴ", exact: true });
    await badge.tap();
    const story = page.locator("#lego-story");
    const canvas = story.locator("canvas");
    const chapter = story.locator("[data-chapter]");
    await expect(page.locator("#about-panel #lego-story")).toBeInViewport({
      ratio: 1,
    });
    await expect(canvas).toHaveAccessibleName(/一時停止$/);
    await page.clock.fastForward(20);
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
    });
    await expect(story).not.toBeInViewport();
    await page.clock.fastForward(9000);
    await expect(chapter).toHaveText("開封");
    await story.evaluate((el) => {
      el.scrollIntoView({ block: "center" });
    });
    await expect(story).toBeInViewport({ ratio: 1 });
    await page.clock.fastForward(100);
    await page.clock.fastForward(8000);
    await expect(chapter).toHaveText("飛行機");
    await canvas.tap();
    await expect(canvas).toHaveAccessibleName(/を再生$/);
    await page.clock.resume();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator("main #lego-story")).toBeInViewport({ ratio: 1 });
    await expect(chapter).toHaveText("飛行機");
    await expect(canvas).toHaveAccessibleName(/を再生$/);
    await badge.tap();
    await expect(story).toBeHidden();
  });
});

test("3D previews prepare shaders before interaction and reuse their renderers", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const prototype: {
      createProgram: (this: WebGL2RenderingContext) => WebGLProgram;
    } = WebGL2RenderingContext.prototype;
    const createProgram = prototype.createProgram;
    prototype.createProgram = function () {
      if (this.canvas instanceof HTMLCanvasElement)
        this.canvas.dataset.prepared = "true";
      return createProgram.call(this);
    };
  });
  await openPage(page, "/#about");
  const ring = page.locator("#health-info canvas");
  const cube = page.locator("#rubiks-cube");
  const lego = page.locator("#lego-story");
  await expect(ring).toHaveAttribute("data-prepared", "true");
  await expect(ring).not.toHaveAttribute("data-rotatable");
  for (const root of [cube, lego]) {
    await expect(root.locator("canvas")).toHaveAttribute(
      "data-prepared",
      "true",
    );
    await expect(root).toHaveAttribute("inert");
    await expect(root).toBeHidden();
  }
  for (const key of ["cube", "lego"]) {
    const busy = await page
      .locator(`[data-badge="${key}"]`)
      .evaluate(async (button) => {
        if (!(button instanceof HTMLButtonElement))
          throw new Error("Missing badge");
        button.click();
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            resolve();
          });
        });
        return document.getElementById(
          button.getAttribute("aria-controls") ?? "",
        )?.ariaBusy;
      });
    expect(busy).toBe("false");
  }
});
