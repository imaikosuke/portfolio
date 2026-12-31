import { preloadModel } from "./model-preload";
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
    let pending: Promise<void> | undefined;

    const prepare = () => {
      pending ??= import("./oura-ring")
        .then(({ createRing }) => {
          if (!signal.aborted) ring = createRing(canvas);
        })
        .catch((error: unknown) => {
          pending = undefined;
          throw error;
        });
      return pending;
    };
    preloadModel(signal, 1500, prepare);
    this.parentElement?.addEventListener(
      "pointerenter",
      () => {
        prepare().catch(() => {});
      },
      { once: true, signal },
    );

    const show = async () => {
      if (!ring && !canvas.hidden) await prepare();
      if (signal.aborted || !open) return;
      // The first frame is ready before the bubble begins to fade in.
      ring?.play();
      button.ariaExpanded = "true";
    };

    const setOpen = (next: boolean) => {
      if (open === next) return;
      open = next;
      if (open) {
        show().catch((error: unknown) => {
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
    let lastPointerX = 0;
    let lastPointerY = 0;
    let ringDrag = false;
    let holdOpenAfterDrag = false;
    const rememberPointer = (event: PointerEvent) => {
      if (event.clientX === 0 && event.clientY === 0) return;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
    };
    const pointerIsInside = (event: PointerEvent) => {
      // WebKit reports lostpointercapture at 0,0.
      const x =
        event.clientX === 0 && event.clientY === 0
          ? lastPointerX
          : event.clientX;
      const y =
        event.clientX === 0 && event.clientY === 0
          ? lastPointerY
          : event.clientY;
      const hit = document.elementFromPoint(x, y);
      return hit instanceof Node && this.contains(hit);
    };
    const closeIfPointerLeft = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (button.matches(":focus-visible")) return;
      if (canvas.hasPointerCapture(event.pointerId)) return;
      if (holdOpenAfterDrag) return;
      if (pointerIsInside(event)) return;
      setOpen(false);
    };
    canvas.addEventListener(
      "pointerdown",
      (event) => {
        rememberPointer(event);
        if (
          event.isPrimary &&
          event.button === 0 &&
          canvas.hasAttribute("data-rotatable")
        )
          ringDrag = true;
      },
      { signal },
    );
    canvas.addEventListener("pointermove", rememberPointer, { signal });
    const endRingDrag = (event: PointerEvent) => {
      rememberPointer(event);
      if (!ringDrag) return;
      ringDrag = false;
      if (!pointerIsInside(event)) holdOpenAfterDrag = true;
    };
    canvas.addEventListener("pointerup", endRingDrag, { signal });
    canvas.addEventListener("pointercancel", endRingDrag, { signal });
    canvas.addEventListener("lostpointercapture", endRingDrag, { signal });
    this.addEventListener(
      "pointerenter",
      () => {
        holdOpenAfterDrag = false;
      },
      { signal },
    );
    this.addEventListener("pointerleave", closeIfPointerLeft, { signal });
    button.addEventListener(
      "focus",
      () => {
        if (button.matches(":focus-visible")) setOpen(true);
      },
      { signal },
    );
    button.addEventListener(
      "blur",
      () => {
        setOpen(false);
      },
      { signal },
    );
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
