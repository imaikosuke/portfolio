import { preloadModel } from "./model-preload";
import { navigate } from "astro:transitions/client";
import { observeDesktop } from "../utils/viewport";
import { mountBackground } from "./background";
import { mountHomeIntro, prepareHomeGreeting } from "./home-intro";
import { bindWorkPreview } from "./work-preview";
import { bindPanelSheet } from "./panel-sheet";

function bindAboutBadges(panel: HTMLElement, signal: AbortSignal) {
  const buttons = panel.querySelectorAll<HTMLButtonElement>("[data-badge]");
  const previews = document.querySelectorAll<HTMLElement>(
    "[data-badge-preview]",
  );
  const badges = new Map<string, HTMLElement>();
  for (const button of buttons) {
    const key = button.dataset.badge;
    const root = document.getElementById(
      button.getAttribute("aria-controls") ?? "",
    );
    if (key && root) badges.set(key, root);
  }
  // Keep a single canvas per badge, including when crossing the breakpoint
  // halfway through a turn or assembly.
  observeDesktop((desktop) => {
    const host = desktop ? document.querySelector("main") : panel;
    for (const [key, root] of badges)
      host?.querySelector(`[data-badge-slot="${key}"]`)?.append(root);
  }, signal);

  async function prepare(key: string, root: HTMLElement, active: AbortSignal) {
    if (key === "cube") {
      const { prepareCube } = await import("./cube");
      if (!active.aborted) return prepareCube(root, active);
    } else if (key === "lego") {
      const { prepareLego } = await import("./lego/story");
      if (!active.aborted) return prepareLego(root, active);
    }
    return undefined;
  }

  function createSession(key: string, root: HTMLElement) {
    const controller = new AbortController();
    const ready = prepare(key, root, controller.signal).catch(
      (error: unknown) => {
        controller.abort();
        throw error;
      },
    );
    return { controller, ready };
  }

  const sessions = new Map<string, ReturnType<typeof createSession>>();
  function getSession(key: string, root: HTMLElement) {
    const existing = sessions.get(key);
    if (existing && !existing.controller.signal.aborted) return existing;
    const next = createSession(key, root);
    sessions.set(key, next);
    next.controller.signal.addEventListener("abort", () => {
      sessions.delete(key);
    });
    return next;
  }
  signal.addEventListener("abort", () => {
    for (const session of sessions.values()) session.controller.abort();
  });
  for (const [key, root] of badges) {
    preloadModel(
      signal,
      key === "cube" ? 2200 : 3000,
      () => getSession(key, root).ready,
    );
  }
  let session: AbortController | undefined;
  const select = (key?: string) => {
    session?.abort();
    session = undefined;
    for (const button of buttons) {
      button.ariaPressed = String(button.dataset.badge === key);
    }
    for (const preview of previews) {
      preview.toggleAttribute(
        "data-active",
        preview.dataset.badgePreview === (key ?? ""),
      );
    }
    for (const root of badges.values()) root.inert = true;
    if (!key) return;
    const root = badges.get(key);
    if (!root) return;
    const { controller, ready } = getSession(key, root);
    session = controller;
    const errorMessage = root.querySelector<HTMLElement>('[role="alert"]');
    if (errorMessage) errorMessage.hidden = true;
    root.removeAttribute("data-loading");
    root.ariaBusy = "true";
    const loading = window.setTimeout(() => {
      if (!controller.signal.aborted) root.setAttribute("data-loading", "");
    }, 500);
    ready
      .finally(() => {
        clearTimeout(loading);
        if (session === controller) root.removeAttribute("data-loading");
      })
      .then(async (start) => {
        if (!controller.signal.aborted) await start?.();
      })
      .catch((error: unknown) => {
        if (signal.aborted || session !== controller) return;
        controller.abort();
        root.ariaBusy = "false";
        root.inert = false;
        if (errorMessage) errorMessage.hidden = false;
        console.warn("Could not render " + key, error);
      });
  };

  for (const button of buttons) {
    const key = button.dataset.badge;
    const root = key && badges.get(key);
    if (key && root) {
      const warm = () => {
        getSession(key, root).ready.catch(() => {});
      };
      button.addEventListener("pointerenter", warm, { signal });
      button.addEventListener("focus", warm, { signal });
    }
    button.addEventListener(
      "click",
      () => {
        select(
          button.ariaPressed === "true" ? undefined : button.dataset.badge,
        );
      },
      { signal },
    );
  }
  return select;
}

function mountNav() {
  const bar = document.querySelector<HTMLElement>(".topbar");
  const nav = document.querySelector<HTMLElement>(".nav");
  const burger = document.querySelector<HTMLButtonElement>(".nav__burger");
  const scroller = document.querySelector<HTMLElement>(".scroller");
  const toggles = nav?.querySelectorAll<HTMLButtonElement>(
    ".nav__item[aria-controls]",
  );
  const firstToggle = toggles?.[0];
  if (
    !bar ||
    !nav ||
    !burger ||
    !scroller ||
    !toggles ||
    !firstToggle ||
    bar.dataset.navReady === "1"
  )
    return;
  bar.dataset.navReady = "1";

  const events = new AbortController();
  const { signal } = events;
  const closeMenu = () => {
    nav.classList.remove("is-open");
    burger.ariaExpanded = "false";
  };
  const isCompact = () => getComputedStyle(burger).display !== "none";
  const syncMenu = () => {
    scroller.style.setProperty(
      "--header-height",
      `${String(bar.offsetHeight)}px`,
    );
    const compact = isCompact();
    if (!compact) closeMenu();
    if (
      compact &&
      document.activeElement instanceof HTMLButtonElement &&
      nav.contains(document.activeElement) &&
      !nav.classList.contains("is-open")
    )
      burger.focus();
    if (!compact && document.activeElement === burger) firstToggle.focus();
  };
  const desktop = observeDesktop(() => {
    bar.classList.remove("is-hidden");
    syncMenu();
  }, signal);
  const panels = new Map<
    string,
    { panel: HTMLElement; toggle: HTMLButtonElement; content: HTMLElement }
  >();
  let resetBadges: (() => void) | undefined;
  const setPanelOpen = (
    panel: HTMLElement,
    toggle: HTMLButtonElement,
    open: boolean,
  ) => {
    // Commit the mobile layout change before starting the fades and header
    // resize. Switching the scroller from flex to block can rebuild its boxes.
    const openingAbout = open && panel.id === "about-panel" && !desktop.matches;
    if (openingAbout) scroller.classList.add("is-opening-about");
    panel.inert = !open;
    toggle.ariaExpanded = String(open);
    if (openingAbout) {
      bar.getBoundingClientRect();
      scroller.classList.remove("is-opening-about");
    }
  };
  const syncPanel = (focus: boolean) => {
    if (desktop.matches && location.hash === "#about+work") {
      // Keep the foreground sheet when a stacked view moves to desktop.
      history.replaceState(history.state, "", "#work");
    }
    const names = location.hash.slice(1).split("+");
    let target: HTMLElement | undefined;
    for (const [name, { panel, toggle, content }] of panels) {
      const open = names.includes(name);
      if (panel.inert === !open) continue;
      setPanelOpen(panel, toggle, open);
      bar.classList.remove("is-hidden");
      if (focus && (open || !target)) target = isCompact() ? burger : toggle;
      if (!open) {
        if (name === "about") resetBadges?.();
        continue;
      }
      closeMenu();
      if (document.documentElement.dataset.directAbout === undefined)
        panel.classList.add("is-revealed");
      content.scrollTop = 0;
      if (!desktop.matches && name === "about") window.scrollTo(0, 0);
      if (!desktop.matches && name === "work")
        target = panel.querySelector("button") ?? target;
    }
    target?.focus({ preventScroll: true });
  };

  const openPanels = () =>
    [...panels].filter(([, { panel }]) => !panel.inert).map(([name]) => name);

  const closePanel = (name?: string, restoreFocus = true) => {
    const url = new URL(location.href);
    url.hash = name
      ? openPanels()
          .filter((key) => key !== name)
          .join("+")
      : "";
    history.replaceState(history.state, "", url);
    syncPanel(restoreFocus);
  };

  for (const toggle of toggles) {
    const panel = document.getElementById(
      toggle.getAttribute("aria-controls") ?? "",
    );
    const content = panel?.querySelector<HTMLElement>(".panel-content");
    if (!panel || !content) continue;
    const name = panel.id.replace(/-panel$/, "");
    panels.set(name, { panel, toggle, content });

    if (panel.id === "work-panel") {
      bindPanelSheet(
        panel,
        content,
        desktop,
        () => {
          if (!panel.inert) closePanel(name);
        },
        signal,
      );
      bindWorkPreview(panel, content, desktop, signal);
    } else {
      resetBadges = bindAboutBadges(panel, signal);
      let previous = 0;
      window.addEventListener(
        "scroll",
        () => {
          const root = document.documentElement;
          const top = Math.max(
            0,
            Math.min(window.scrollY, root.scrollHeight - root.clientHeight),
          );
          if (
            !desktop.matches &&
            !panel.inert &&
            panels.get("work")?.panel.inert &&
            !nav.classList.contains("is-open") &&
            top !== previous
          ) {
            bar.classList.toggle("is-hidden", top > previous && top > 0);
          }
          previous = top;
        },
        { passive: true, signal },
      );
    }
    panel.addEventListener(
      "transitionend",
      (event) => {
        if (
          event.target === panel &&
          event.propertyName === "visibility" &&
          panel.inert
        ) {
          panel.classList.remove("is-revealed");
        }
      },
      { signal },
    );
    toggle.addEventListener(
      "click",
      () => {
        closeMenu();
        if (!panel.inert) {
          closePanel(name);
          return;
        }
        // Astro handles same-page fragments without replacing the document.
        const names = desktop.matches ? [name] : [...openPanels(), name].sort();
        navigate("#" + names.join("+"))
          .then(() => {
            if (!signal.aborted) syncPanel(true);
          })
          .catch((error: unknown) => {
            console.warn("Panel navigation failed", error);
          });
      },
      { signal },
    );
  }
  syncPanel(false);
  desktop.addEventListener(
    "change",
    () => {
      syncPanel(true);
    },
    { signal },
  );
  if (document.documentElement.dataset.directAbout !== undefined) {
    // Commit the initial layout before restoring transitions for subsequent clicks.
    bar.getBoundingClientRect();
    delete document.documentElement.dataset.directAbout;
  }
  window.addEventListener(
    "hashchange",
    () => {
      syncPanel(true);
    },
    { signal },
  );
  document.addEventListener(
    "click",
    (event) => {
      const { target } = event;
      if (!(target instanceof Element)) return;
      const visible = [...panels.values()].filter(({ panel }) => !panel.inert);
      if (
        visible.length &&
        !visible.some(({ panel }) => panel.contains(target)) &&
        !target.closest("[data-badge-slot]") &&
        !target.closest(".nav__item[aria-controls]")
      ) {
        const link = target.closest("a[href]");
        if (link?.getAttribute("href") === "/" && location.pathname === "/") {
          event.preventDefault();
          closePanel(undefined, false);
        } else if (desktop.matches && (!link || !nav.contains(link))) {
          closePanel(undefined, false);
        }
      }
      if (!nav.classList.contains("is-open")) return;
      if (target.closest(".nav__burger")) return;
      closeMenu();
    },
    { capture: true, signal },
  );
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape") return;
      const name = openPanels().at(-1);
      if (name) closePanel(name);
    },
    { signal },
  );
  bar.addEventListener(
    "focusin",
    () => {
      bar.classList.remove("is-hidden");
    },
    { signal },
  );
  const glass = () => bar.classList.toggle("is-glass", scroller.scrollTop > 8);
  scroller.addEventListener("scroll", glass, { passive: true });
  glass();

  const observer = new ResizeObserver(syncMenu);
  observer.observe(bar);
  document.addEventListener(
    "astro:before-swap",
    () => {
      observer.disconnect();
      events.abort();
    },
    { once: true },
  );

  burger.addEventListener("click", () => {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
}

function mountSite() {
  const card = document.querySelector<HTMLElement>(".card");
  if (card) mountBackground(card);
  mountNav();
  mountHomeIntro().catch((error: unknown) => {
    console.warn("Home intro failed", error);
  });
}

document.addEventListener("astro:after-swap", prepareHomeGreeting);
document.addEventListener("astro:page-load", mountSite);
