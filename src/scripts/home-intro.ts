import { revealDesktopIcons } from "./desktop";

let introPlayed = false;

function setBubbleText(bubble: HTMLElement, textEl: HTMLElement, text: string) {
  const from = bubble.offsetWidth;
  textEl.textContent = text;
  bubble.style.width = "auto";
  const to = bubble.offsetWidth;
  bubble.style.width = `${from}px`;
  bubble.offsetWidth;
  bubble.style.width = `${to}px`;
}

export function mountHomeIntro(root: ParentNode = document) {
  const stage = root.querySelector<HTMLElement>("[data-home-stage]");
  if (!stage || stage.dataset.introReady === "1") return;
  stage.dataset.introReady = "1";

  const bubble = stage.querySelector<HTMLElement>(".bubble");
  const textEl = stage.querySelector<HTMLElement>(".bubble__text");
  const wrap = stage.querySelector<HTMLElement>(".bubble-wrap");
  const intro = stage.querySelector<HTMLElement>("[data-hero-intro]");
  if (!bubble || !textEl || !wrap || !intro) return;

  const chars: HTMLElement[] = [];
  [...intro.childNodes].forEach((node) => {
    if (node.nodeType !== Node.TEXT_NODE) return;
    const fragment = document.createDocumentFragment();
    [...(node.textContent || "")].forEach((char) => {
      const span = document.createElement("span");
      span.className = "ch";
      span.textContent = char;
      fragment.append(span);
      chars.push(span);
    });
    node.replaceWith(fragment);
  });

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const showWelcome = (animateIcons: boolean) => {
    wrap.style.setProperty("--lp", "1");
    wrap.classList.add("is-light");
    setBubbleText(bubble, textEl, "welcome!");
    chars.forEach((char) => char.classList.add("on"));
    if (animateIcons) revealDesktopIcons();
    else {
      document.querySelectorAll(".logos .file").forEach((file) => {
        file.classList.remove("is-hidden");
      });
    }
  };

  if (introPlayed || reduceMotion) {
    introPlayed = true;
    showWelcome(false);
    return;
  }

  introPlayed = true;
  wrap.style.setProperty("--lp", "0");
  wrap.classList.remove("is-light");
  const start = performance.now() + 240;
  const duration = 1800;

  const step = (time: number) => {
    const progress = Math.max(0, Math.min(1, (time - start) / duration));
    const eased = 1 - (1 - progress) ** 2.2;
    textEl.textContent = `loading ${Math.round(eased * 100)}%`;
    wrap.style.setProperty("--lp", (eased ** 2.5).toFixed(3));
    wrap.classList.toggle("is-light", eased > 0.76);
    if (progress < 1) {
      requestAnimationFrame(step);
      return;
    }
    textEl.classList.add("is-swap");
    window.setTimeout(() => {
      setBubbleText(bubble, textEl, "welcome!");
      textEl.classList.remove("is-swap");
      const caret = document.createElement("span");
      caret.className = "caret";
      caret.setAttribute("aria-hidden", "true");
      let index = 0;
      const type = () => {
        chars[index].classList.add("on");
        chars[index].after(caret);
        index += 1;
        if (index < chars.length) {
          window.setTimeout(
            type,
            chars[index - 1].textContent === "。" ? 220 : 36,
          );
        } else {
          window.setTimeout(() => caret.remove(), 1400);
        }
      };
      window.setTimeout(type, 280);
      window.setTimeout(() => revealDesktopIcons(), 420);
    }, 180);
  };

  requestAnimationFrame(step);
}
