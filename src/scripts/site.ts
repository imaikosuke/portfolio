import { site } from "../data/site";
import { mountBackground } from "./background";
import { mountDesktop } from "./desktop";
import { mountHomeIntro } from "./home-intro";

let clockTimer = 0;

function mountClock() {
  const clocks = document.querySelectorAll<HTMLElement>("[data-clock]");
  if (!clocks.length) return;
  if (clockTimer) window.clearInterval(clockTimer);
  const format = () => {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: site.timeZone,
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      })
        .formatToParts(new Date())
        .map((part) => [part.type, part.value]),
    );
    const text = `${parts.weekday} ${parts.day} ${parts.month}, ${parts.hour}:${parts.minute}`;
    clocks.forEach((clock) => {
      clock.textContent = text;
    });
  };
  format();
  clockTimer = window.setInterval(format, 15000);
}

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
    const compact = window.innerWidth <= 760 || bar.clientWidth < 860;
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
  mountClock();
  mountNav();
  mountDesktop();
  mountHomeIntro();
}
