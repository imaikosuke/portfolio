export function bindPanelSheet(
  panel: HTMLElement,
  content: HTMLElement,
  desktop: MediaQueryList,
  close: () => void,
  signal: AbortSignal,
) {
  const backdrop = panel.previousElementSibling;
  const closeButton = panel.querySelector("button");
  if (!(backdrop instanceof HTMLElement) || !closeButton) return;

  backdrop.addEventListener("click", close, { signal });
  closeButton.addEventListener("click", close, { signal });

  let startY: number | undefined;
  let offset = 0;
  let pointer: number | undefined;

  const reset = () => {
    startY = undefined;
    pointer = undefined;
    offset = 0;
    panel.classList.remove("is-dragging");
    panel.style.removeProperty("--drag-offset");
    backdrop.style.removeProperty("opacity");
  };

  const start = (target: EventTarget | null, y: number) => {
    if (desktop.matches || panel.inert || !(target instanceof Element)) return;
    if (target.closest("button, a")) return;
    if (content.contains(target) && content.scrollTop > 0) return;
    startY = y;
  };

  const move = (y: number) => {
    if (startY === undefined) return;
    const distance = y - startY;
    if (distance < 0 && !offset) {
      reset();
      return;
    }
    if (distance < 5 && !offset) return;
    offset = Math.max(0, distance);
    panel.classList.add("is-dragging");
    panel.style.setProperty("--drag-offset", `${String(offset)}px`);
    backdrop.style.opacity = String(
      Math.max(0, 1 - offset / panel.clientHeight),
    );
  };

  const finish = () => {
    const dismiss = offset >= Math.min(96, panel.clientHeight * 0.25);
    reset();
    if (dismiss) close();
  };

  desktop.addEventListener("change", reset, { signal });
  panel.addEventListener(
    "pointerdown",
    (event) => {
      if (
        event.pointerType === "touch" ||
        !event.isPrimary ||
        event.button !== 0
      )
        return;
      start(event.target, event.clientY);
      if (startY === undefined) return;
      pointer = event.pointerId;
      panel.setPointerCapture(pointer);
    },
    { signal },
  );
  panel.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerId === pointer) move(event.clientY);
    },
    { signal },
  );
  panel.addEventListener(
    "pointerup",
    (event) => {
      if (event.pointerId === pointer) finish();
    },
    { signal },
  );
  panel.addEventListener(
    "lostpointercapture",
    (event) => {
      if (event.pointerId === pointer) reset();
    },
    { signal },
  );

  // Keep native scrolling until a downward pull starts at the top of the list.
  panel.addEventListener(
    "touchstart",
    (event) => {
      const touch = event.touches[0];
      if (event.touches.length !== 1 || !touch) {
        reset();
        return;
      }
      start(event.target, touch.clientY);
    },
    { passive: true, signal },
  );
  panel.addEventListener(
    "touchmove",
    (event) => {
      const touch = event.touches[0];
      if (!touch || startY === undefined) return;
      if (!event.cancelable) {
        reset();
        return;
      }
      move(touch.clientY);
      if (offset) event.preventDefault();
    },
    { passive: false, signal },
  );
  panel.addEventListener("touchend", finish, { signal });
  panel.addEventListener("touchcancel", reset, { signal });
}
