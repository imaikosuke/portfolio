import { expect, type Page } from "@playwright/test";

export const phone = { width: 390, height: 844 };

// Reduced motion still leaves transition delays, notably on the collapsed menu.
export async function settle(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const animations = document
      .getAnimations()
      .filter(
        (animation) =>
          animation.effect?.getComputedTiming().endTime !== Infinity,
      );
    await Promise.all(animations.map((animation) => animation.finished));
  });
}

export async function openPage(page: Page, path = "/") {
  await page.goto(path);
  await expect(page.locator("header")).toHaveAttribute("data-nav-ready", "1");
  await page.evaluate(async () => {
    await Promise.all(
      Array.from(document.images)
        .filter((img) => img.src)
        .map((img) => img.decode()),
    );
  });
}

export async function expectMessage(
  page: Page,
  name: "greeting" | "about" | "cube" | "lego" | "work" | "oura",
) {
  const visible = page.locator("[data-message]").filter({ visible: true });
  await expect(visible).toHaveCount(1);
  await expect(visible).toHaveAttribute("data-message", name);
  await expect(visible).toHaveCSS("opacity", "1");
}
