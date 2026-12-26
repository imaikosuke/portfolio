import { observeDesktop } from "../utils/viewport";

class TokyoClock extends HTMLElement {
  timer?: number;
  private events?: AbortController;

  connectedCallback() {
    const clock = this.querySelector("time");
    if (!clock) return;
    const values = clock.querySelectorAll<HTMLElement>(".value");
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: this.dataset.zone,
      month: "short",
      weekday: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });

    const tick = () => {
      const now = new Date();
      const { weekday, day, month, hour, minute, second } = Object.fromEntries(
        formatter.formatToParts(now).map(({ type, value }) => [type, value]),
      );
      if (!weekday || !day || !month || !hour || !minute || !second)
        throw new Error("Missing clock display parts");
      const next = [weekday, day, month, ...Array.from(hour + minute + second)];
      let delay = 0;
      for (let i = values.length - 1; i >= 0; i--) {
        const value = values[i];
        const text = next[i];
        if (!value || text === undefined || value.textContent === text)
          continue;
        if (clock.dateTime && !reducedMotion.matches) {
          // The previous value sits one line below the incoming value.
          value.dataset.previous = value.textContent;
          value.animate(
            { transform: ["translateY(-100%)", "translateY(0)"] },
            {
              duration: 340,
              delay,
              easing: "cubic-bezier(.4,0,.2,1)",
              fill: "backwards",
            },
          );
          delay += 55;
        }
        value.textContent = text;
      }
      clock.setAttribute(
        "aria-label",
        `${weekday} ${day} ${month}, ${hour}:${minute}:${second}`,
      );
      clock.dateTime = now.toISOString();
      this.timer = window.setTimeout(tick, 1000 - (now.getTime() % 1000));
    };
    this.events = new AbortController();
    observeDesktop((isDesktop) => {
      clearTimeout(this.timer);
      if (isDesktop) tick();
    }, this.events.signal);
  }

  disconnectedCallback() {
    this.events?.abort();
    clearTimeout(this.timer);
  }
}
customElements.define("tokyo-clock", TokyoClock);
