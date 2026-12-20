import { Vector2 } from "three";

// Time constants in milliseconds. The remaining angle decays exponentially
// so the same gesture feels the same at different display refresh rates.
const followTime = 38;
const coastTime = 210;

export function bindRingDrag(
  canvas: HTMLCanvasElement,
  rotate: (dx: number, dy: number) => void,
  reducedMotion: MediaQueryList,
  signal: AbortSignal,
) {
  const pending = new Vector2();
  let drag: { id: number; x: number; y: number } | undefined;
  let frame = 0;
  let previous = 0;

  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
    pending.set(0, 0);
    if (drag && canvas.hasPointerCapture(drag.id))
      canvas.releasePointerCapture(drag.id);
    drag = undefined;
  }

  function tick(now: number) {
    const elapsed = Math.max(0, now - previous);
    previous = now;
    const decay = Math.exp(-elapsed / (drag ? followTime : coastTime));
    const done = pending.length() * decay < 0.001;
    const fraction = done ? 1 : 1 - decay;
    rotate(pending.x * fraction, pending.y * fraction);
    pending.multiplyScalar(1 - fraction);
    frame = done ? 0 : requestAnimationFrame(tick);
  }

  function start(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    // Keep focus on the health button while manipulating the ring.
    event.preventDefault();
    if (!canvas.hasAttribute("data-rotatable")) return;
    cancel();
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function move(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return;
    const scale = Math.PI / canvas.clientHeight;
    const dx = (event.clientX - drag.x) * scale;
    const dy = (event.clientY - drag.y) * scale;
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (reducedMotion.matches) {
      rotate(dx, dy);
      return;
    }
    pending.x += dx;
    pending.y += dy;
    if (!frame) {
      previous = event.timeStamp;
      frame = requestAnimationFrame(tick);
    }
  }

  function end(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    if (event.type !== "pointerup" || reducedMotion.matches) {
      cancel();
      return;
    }
    // Angular velocity is pending / followTime. Preserve it when switching
    // to the longer coast, but cap the extra travel for abrupt flicks.
    const extra = pending.clone().multiplyScalar(coastTime / followTime - 1);
    pending.add(extra.clampLength(0, Math.PI / 2));
  }

  canvas.addEventListener("pointerdown", start, { signal });
  canvas.addEventListener("pointermove", move, { signal });
  canvas.addEventListener("pointerup", end, { signal });
  canvas.addEventListener("pointercancel", end, { signal });
  canvas.addEventListener("lostpointercapture", end, { signal });

  return cancel;
}
