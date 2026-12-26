import { observeDesktop } from "../utils/viewport";
import { mountBackground } from "./background";
import { mountHomeIntro, prepareHomeGreeting } from "./home-intro";
import { bindWorkPreview } from "./work-preview";
import { bindWorkSheet } from "./work-sheet";

function mountNav() {
  const bar = document.querySelector<HTMLElement>(".topbar");
  const nav = document.querySelector<HTMLElement>(".nav");
  const burger = document.querySelector<HTMLButtonElement>(".nav__burger");
  const scroller = document.querySelector<HTMLElement>(".scroller");
  const work = document.querySelector<HTMLButtonElement>(".nav__work-toggle");
  const panel = document.getElementById("work-panel");
  const history = panel?.querySelector<HTMLElement>(".work-history");
  if (
    !bar ||
    !nav ||
    !burger ||
    !scroller ||
    !work ||
    !panel ||
    !history ||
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
    const compact = isCompact();
    if (!compact) closeMenu();
    if (
      compact &&
      document.activeElement === work &&
      !nav.classList.contains("is-open")
    )
      burger.focus();
    if (!compact && document.activeElement === burger) work.focus();
  };
  const desktop = observeDesktop(syncMenu, signal);
  const setWork = (open: boolean, restoreFocus = true) => {
    closeMenu();
    work.ariaExpanded = String(open);
    panel.inert = !open;
    if (open) {
      panel.classList.add("is-revealed");
      history.scrollTop = 0;
      if (!desktop.matches) {
        panel.querySelector("button")?.focus({ preventScroll: true });
        return;
      }
    }
    if (restoreFocus) {
      const target = isCompact() ? burger : work;
      target.focus({ preventScroll: true });
    }
  };

  bindWorkSheet(
    panel,
    history,
    desktop,
    () => {
      setWork(false);
    },
    signal,
  );
  bindWorkPreview(panel, history, desktop, signal);
  panel.addEventListener(
    "transitionend",
    (event) => {
      if (
        event.target === panel &&
        event.propertyName === "translate" &&
        panel.inert
      ) {
        panel.classList.remove("is-revealed");
      }
    },
    { signal },
  );
  work.addEventListener(
    "click",
    () => {
      setWork(panel.inert);
    },
    { signal },
  );
  document.addEventListener(
    "click",
    (event) => {
      if (!(event.target instanceof Element)) return;
      if (
        desktop.matches &&
        !panel.inert &&
        !panel.contains(event.target) &&
        !work.contains(event.target)
      ) {
        if (event.target.closest('a[href="/"]') && location.pathname === "/")
          event.preventDefault();
        setWork(false, false);
      }
      if (!nav.classList.contains("is-open")) return;
      if (event.target.closest(".nav__burger, .nav__items")) return;
      closeMenu();
    },
    { capture: true, signal },
  );
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && !panel.inert) setWork(false);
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
