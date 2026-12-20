import { mountBackground } from "./background";
import { mountHomeIntro } from "./home-intro";

function mountNav() {
  const bar = document.querySelector<HTMLElement>(".topbar");
  const nav = document.querySelector<HTMLElement>(".nav");
  const burger = document.querySelector<HTMLButtonElement>(".nav__burger");
  const scroller = document.querySelector<HTMLElement>(".scroller");
  if (!bar || !nav || !burger || !scroller || bar.dataset.navReady === "1")
    return;
  bar.dataset.navReady = "1";

  const glass = () => bar.classList.toggle("is-glass", scroller.scrollTop > 8);
  scroller.addEventListener("scroll", glass, { passive: true });
  glass();

  const measure = () => {
    const compact = bar.clientWidth < 1160;
    bar.classList.toggle("is-compact", compact);
    if (!compact) {
      nav.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    }
  };
  measure();
  addEventListener("resize", measure);

  burger.addEventListener("click", () => {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
}

export function mountSite() {
  const card = document.querySelector<HTMLElement>(".card");
  if (card) mountBackground(card);
  mountNav();
  mountHomeIntro().catch((error: unknown) => {
    console.warn("Home intro failed", error);
  });
}
