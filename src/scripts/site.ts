import { navigate } from "astro:transitions/client";
import { observeDesktop } from "../utils/viewport";
import { mountBackground } from "./background";
import { mountHomeIntro, prepareHomeGreeting } from "./home-intro";
import { bindWorkPreview } from "./work-preview";
import { bindPanelSheet } from "./panel-sheet";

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
  let active: { panel: HTMLElement; toggle: HTMLButtonElement } | undefined;

  const hidePanel = (restoreFocus: boolean) => {
    if (!active) return;
    const { panel, toggle } = active;
    active = undefined;
    bar.classList.remove("is-hidden");
    toggle.ariaExpanded = "false";
    panel.inert = true;
    if (restoreFocus) {
      const target = isCompact() ? burger : toggle;
      target.focus({ preventScroll: true });
    }
  };

  const closePanel = (restoreFocus = true) => {
    if (!active) return;
    const url = new URL(location.href);
    url.hash = "";
    history.replaceState(history.state, "", url);
    hidePanel(restoreFocus);
  };

  const syncPanel = (focus: boolean) => {
    const next = panels.get(location.hash);
    if (active === next) return;
    hidePanel(focus && !next);
    if (!next) return;
    closeMenu();
    active = next;
    const { panel, toggle, content } = next;
    toggle.ariaExpanded = "true";
    panel.inert = false;
    if (document.documentElement.dataset.directAbout === undefined)
      panel.classList.add("is-revealed");
    content.scrollTop = 0;
    const target = desktop.matches
      ? toggle
      : (panel.querySelector("button") ?? (isCompact() ? burger : toggle));
    if (focus || (!desktop.matches && panel.id === "work-panel"))
      target.focus({ preventScroll: true });
  };

  for (const toggle of toggles) {
    const panel = document.getElementById(
      toggle.getAttribute("aria-controls") ?? "",
    );
    const content = panel?.querySelector<HTMLElement>(".panel-content");
    if (!panel || !content) continue;
    const hash = "#" + panel.id.replace(/-panel$/, "");
    panels.set(hash, { panel, toggle, content });

    if (panel.id === "work-panel") {
      bindPanelSheet(
        panel,
        content,
        desktop,
        () => {
          if (active?.panel === panel) closePanel();
        },
        signal,
      );
      bindWorkPreview(panel, content, desktop, signal);
    } else {
      let previous = 0;
      content.addEventListener(
        "scroll",
        () => {
          const top = Math.max(
            0,
            Math.min(
              content.scrollTop,
              content.scrollHeight - content.clientHeight,
            ),
          );
          if (
            !desktop.matches &&
            !panel.inert &&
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
        if (active?.panel === panel) {
          closePanel();
          return;
        }
        // Astro handles same-page fragments without replacing the document.
        navigate(hash)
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
      if (!(event.target instanceof Element)) return;
      if (
        active &&
        !active.panel.contains(event.target) &&
        !event.target.closest(".nav__item[aria-controls]")
      ) {
        const link = event.target.closest("a[href]");
        if (link?.getAttribute("href") === "/" && location.pathname === "/") {
          event.preventDefault();
          closePanel(false);
        } else if (desktop.matches && (!link || !nav.contains(link))) {
          closePanel(false);
        }
      }
      if (!nav.classList.contains("is-open")) return;
      if (event.target.closest(".nav__burger")) return;
      closeMenu();
    },
    { capture: true, signal },
  );
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") closePanel();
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
