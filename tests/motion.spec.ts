import { test, expect } from "@playwright/test";
import { expectMessage, openPage, phone } from "./site";

test.use({ contextOptions: { reducedMotion: "no-preference" } });

for (const mobile of [false, true]) {
  test(`home reveals the header and footer after writing on ${mobile ? "mobile" : "desktop"}`, async ({
    page,
  }) => {
    if (mobile) await page.setViewportSize(phone);
    await openPage(page);
    await expect(page.locator("html")).toHaveAttribute(
      "data-home-intro",
      "revealing",
    );
    await expect(page.locator(".signature")).toBeVisible();
    const timings = await page.evaluate(() =>
      [".topbar", ".footer__links", ".footer__copy"].map((selector) => {
        const element = document.querySelector(selector);
        const effect = element
          ?.getAnimations()
          .find((animation) => animation instanceof CSSAnimation)?.effect;
        if (!(effect instanceof KeyframeEffect)) throw new Error(selector);
        const { delay, duration } = effect.getTiming();
        const start = effect.getKeyframes()[0];
        return [delay, duration, start?.opacity, start?.transform];
      }),
    );
    expect(timings).toEqual([
      [180, 1060, "0", mobile ? "translateY(-4px)" : "translateY(-8px)"],
      [260, 1040, "0", mobile ? "translateY(4px)" : "translateY(6px)"],
      [260, 1040, "0", "translateY(0px)"],
    ]);
  });
}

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
  await expect(page.locator(".signature")).toHaveCSS("width", "540px");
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
  const intro = ["pending", "entering", "greeting", "writing", "revealing"].map(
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
  for (const path of ["/contact", "/"]) {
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

test("RollText follows pointer hover and keyboard focus on the parent control", async ({
  page,
}) => {
  await openPage(page, "/about");
  const about = page.getByRole("button", { name: /About/ });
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

test("About and Work replace each other on desktop", async ({ page }) => {
  await openPage(page, "/contact");
  const about = page.getByRole("button", { name: /About/ });
  const panel = page.locator("#about-panel");
  const card = page.locator(".card");
  await about.click();
  await expect(page).toHaveURL("/contact#about");
  await expect(about).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeInViewport({ ratio: 1 });
  await expect(card).toHaveCSS("left", "480px");
  await expect(panel.getByRole("heading", { name: "About" })).toBeVisible();
  await expect(panel.locator(".panel-content")).toHaveCSS(
    "scrollbar-width",
    "none",
  );
  const work = page.getByRole("button", { name: /Work/ });
  await work.click();
  await expect(page).toHaveURL("/contact#work");
  await expect(about).toHaveAttribute("aria-expanded", "false");
  await expect(work).toHaveAttribute("aria-expanded", "true");
  await expect(work).toBeFocused();
  await expect(panel).toBeHidden();
  await expect(card).toHaveCSS("left", "20px");
  await expect(card).toHaveCSS("right", "480px");
  await expect(page.locator("#work-panel")).toBeVisible();
  await about.click();
  await expect(page).toHaveURL("/contact#about");
  await expect(about).toBeFocused();
  await expect(work).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#work-panel")).toBeHidden();
  await expect(card).toHaveCSS("right", "20px");
  await expect(panel).toBeVisible();
});

test("shared panel URLs survive reload and browser history", async ({
  page,
}) => {
  await openPage(page, "/#about");
  const about = page.locator("#about-panel");
  const work = page.locator("#work-panel");
  await expect(about).toBeVisible();
  await expectMessage(page, "about");
  await expect(page.locator("header")).toBeVisible();
  await page.getByRole("button", { name: /Work/ }).click();
  await expect(page).toHaveURL("/#work");
  await expectMessage(page, "work");
  await page.reload();
  await expect(about).toBeHidden();
  await expect(work).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL("/#about");
  await expect(about).toBeVisible();
  await expectMessage(page, "about");
  await expect(work).toBeHidden();
  await page.goForward();
  await expect(page).toHaveURL("/#work");
  await expect(work).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL("/");
  await expect(work).toBeHidden();
  await expectMessage(page, "greeting");
});

test("browser history restores panels across page navigation", async ({
  page,
}) => {
  await openPage(page, "/?source=link");
  await page.getByRole("button", { name: /Work/ }).click();
  await expect(page).toHaveURL("/?source=link#work");
  await page.getByRole("link", { name: /Contact/ }).click();
  await expect(page).toHaveURL("/contact");
  await page.goBack();
  await expect(page.locator("#work-panel")).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL("/?source=link");
  await expect(page.locator("#work-panel")).toBeHidden();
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
  test("About fills the screen and keeps the expanded menu above the profile", async ({
    page,
  }) => {
    await openPage(page);
    const menu = page.getByRole("button", { name: "Menu" });
    const panel = page.locator("#about-panel");
    const card = page.locator(".card");
    const nav = page.locator(".nav");
    await menu.tap();
    const width = await nav.evaluate((el) => el.clientWidth);
    const timings = () =>
      page.evaluate(() => {
        const timing = (selector: string, property: string) => {
          const animation = document
            .querySelector(selector)
            ?.getAnimations({ subtree: selector === ".card" })
            .find(
              (item) =>
                item instanceof CSSTransition &&
                item.transitionProperty === property &&
                (selector !== ".card" ||
                  (item.effect instanceof KeyframeEffect &&
                    item.effect.pseudoElement === "::before")),
            );
          if (!animation?.effect)
            throw new Error("Missing " + property + " transition");
          const { delay, endTime } = animation.effect.getComputedTiming();
          return { delay, endTime };
        };
        return {
          header: timing(".actions", "max-width"),
          background: timing(".card", "opacity"),
          profile: timing("#about-panel", "opacity"),
          character: timing(".greeting", "translate"),
          bubble: timing(".bubble-wrap", "opacity"),
        };
      });
    await page.getByRole("button", { name: /About/ }).tap();
    await expect(page).toHaveURL("/#about");
    const exit = await timings();
    expect(exit.background.delay).toBe(160);
    expect(exit.profile.delay).toBe(400);
    expect(exit.character.delay).toBe(exit.bubble.endTime);
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toHaveCSS("translate", "none");
    await expect(panel).toHaveCSS("opacity", "1");
    await expect(panel.locator("article")).toHaveCSS("animation-name", "none");
    await expect(page.locator(".greeting")).toBeHidden();
    await expect(page.locator(".greeting")).toHaveCSS(
      "translate",
      "-100% 100%",
    );
    await expect(page.locator("footer")).toBeHidden();
    await expect(page.locator("main")).toBeHidden();
    await expect(page.locator("health-score")).toBeHidden();
    await expect(menu).toBeFocused();
    await expect(nav).toHaveCSS("width", "334px");
    expect(await nav.evaluate((el) => el.clientWidth)).toBeGreaterThan(width);
    await expect(card).toHaveCSS("inset", "0px");
    await expect(card).toHaveCSS("border-radius", "0px");
    const content = panel.locator(".panel-content");
    await expect(content).toHaveCSS("background-image", /radial-gradient/);
    await expect(content).toHaveCSS("background-size", "24px 24px");
    await expect(content).toHaveCSS("background-attachment", "local");
    await menu.tap();
    await nav.getByRole("link", { name: /Home/ }).tap();
    const entry = await timings();
    expect(entry.bubble.delay).toBe(entry.character.endTime);
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(page).toHaveURL("/");
    await expect(panel).toBeHidden();
    await expect(page.locator(".greeting")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();
    await expect(page.locator("health-score")).toBeVisible();
    await expect(page.locator(".bubble-wrap")).toHaveCSS("opacity", "1");

    await menu.tap();
    await page.getByRole("button", { name: /About/ }).tap();
    await expect(page).toHaveURL("/#about");
    expect(await timings()).toEqual(exit);
    await expect(panel).toHaveCSS("opacity", "1");
    await expect(nav).toHaveCSS("width", "334px");
  });

  test("the About header follows scroll direction and stays available to the menu", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      for (const name of ["animationstart", "transitionrun"]) {
        document.addEventListener(name, (event) => {
          if (
            event.target instanceof Element &&
            event.target.closest(".card, .greeting") &&
            getComputedStyle(event.target).visibility === "visible" &&
            event.target.getClientRects().length > 0
          ) {
            performance.mark("initial-about-motion");
          }
        });
      }
    });
    await openPage(page, "/#about");
    const bar = page.locator("header");
    const content = page.locator("#about-panel .panel-content");
    await expect(content).toBeVisible();
    await expect(content).toHaveCSS("mask-image", /linear-gradient/);
    await expect(page.locator(".card")).toHaveCSS("inset", "0px");
    expect(
      await page.evaluate(
        () => performance.getEntriesByName("initial-about-motion").length,
      ),
    ).toBe(0);
    await page.mouse.wheel(0, 200);
    await expect(bar).toHaveCSS("translate", "0px -100%");
    expect(await page.evaluate(() => window.scrollY)).toBe(200);
    await expect(content).toHaveJSProperty("scrollTop", 0);
    await page.mouse.wheel(0, -50);
    await expect(bar).toHaveCSS("translate", "none");
    await page.getByRole("button", { name: "Menu" }).tap();
    await page.getByRole("button", { name: /Work/ }).tap();
    await expect(page).toHaveURL("/#about+work");
    await expect(page.locator("#about-panel")).toBeVisible();
    const close = page.getByRole("button", { name: "Workを閉じる" });
    await expect(close).toBeFocused();
    await page.mouse.move(100, 100);
    await page.mouse.wheel(0, 100);
    await close.tap();
    await expect(page).toHaveURL("/#about");
    expect(await page.evaluate(() => window.scrollY)).toBe(150);
  });

  test("Work keeps its scroll limit while opening and returns focus to Menu on Escape", async ({
    page,
  }) => {
    await openPage(page, "/about");
    const menu = page.getByRole("button", { name: "Menu" });
    await menu.tap();
    await page.getByRole("button", { name: /Work/ }).tap();
    await expect(
      page.getByRole("button", { name: "Workを閉じる" }),
    ).toBeFocused();
    await expect(page).toHaveURL("/about#work");
    const history = page.locator("#work-panel .work-history");
    await expect(history).toHaveCSS("overscroll-behavior-y", "none");
    const gap = await history.evaluate((list) => {
      const last = list.querySelector("article:last-child");
      if (!last) throw new Error("Missing final Work entry");
      list.scrollTop = list.scrollHeight;
      return (
        list.getBoundingClientRect().bottom -
        last.getBoundingClientRect().bottom
      );
    });
    expect(gap).toBeCloseTo(28, 0);
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL("/about");
    await expect(menu).toBeFocused();
  });
});
