import type { createRing } from "./oura-ring";

class HealthScore extends HTMLElement {
  private events?: AbortController;

  connectedCallback() {
    const button = this.querySelector("button");
    const canvas = this.querySelector("canvas");
    if (!button || !canvas) return;

    this.events = new AbortController();
    const { signal } = this.events;
    let ring: ReturnType<typeof createRing> | undefined;
    let open = false;
    let loading = false;

    // Start fetching Three.js as the pointer enters the header controls.
    const loadRing = () => import("./oura-ring");
    this.parentElement?.addEventListener(
      "pointerenter",
      () => {
        loadRing().catch(() => {
          // Opening the panel will retry and handle a failed load.
        });
      },
      { once: true, signal },
    );

    const show = async () => {
      if (loading) return;
      if (!ring && !canvas.hidden) {
        loading = true;
        const { createRing } = await loadRing();
        loading = false;
        if (signal.aborted || !open) return;
        ring = createRing(canvas);
      }
      // The first frame is ready before the bubble begins to fade in.
      ring?.play();
      button.ariaExpanded = "true";
    };

    const setOpen = (next: boolean) => {
      if (open === next) return;
      open = next;
      if (open) {
        show().catch((error: unknown) => {
          loading = false;
          if (signal.aborted) return;
          canvas.hidden = true;
          if (open) button.ariaExpanded = "true";
          console.warn("Could not render Oura Ring", error);
        });
      } else {
        button.ariaExpanded = "false";
        ring?.stop();
      }
    };

    button.addEventListener(
      "pointerenter",
      (event) => {
        if (event.pointerType !== "touch") setOpen(true);
      },
      { signal },
    );
    this.addEventListener(
      "pointerleave",
      (event) => {
        if (event.pointerType !== "touch" && !button.matches(":focus-visible"))
          setOpen(false);
      },
      { signal },
    );
    button.addEventListener(
      "focus",
      () => {
        if (button.matches(":focus-visible")) setOpen(true);
      },
      { signal },
    );
    button.addEventListener("blur", () => setOpen(false), { signal });
    button.addEventListener(
      "keydown",
      (event) => {
        if (!ring || !canvas.hasAttribute("data-rotatable")) return;
        const dx =
          Number(event.key === "ArrowRight") -
          Number(event.key === "ArrowLeft");
        const dy =
          Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");
        if (!dx && !dy) return;
        event.preventDefault();
        const step = Math.PI / 12;
        ring.rotate(dx * step, dy * step);
      },
      { signal },
    );
    button.addEventListener(
      "click",
      () => {
        setOpen(!open);
      },
      { signal },
    );
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (!event.composedPath().includes(this)) setOpen(false);
      },
      { signal },
    );
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") setOpen(false);
      },
      { signal },
    );
    signal.addEventListener("abort", () => ring?.dispose());
  }

  disconnectedCallback() {
    this.events?.abort();
  }
}

customElements.define("health-score", HealthScore);
