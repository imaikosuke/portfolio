import { Vector2 } from "three";

// Time constants in milliseconds. The remaining angle decays exponentially
// so the same gesture feels the same at different display refresh rates.
const followTime = 38;
const coastTime = 320;
const velocityTime = 70;
const idleVelocityTime = 48;
const maxCoast = Math.PI / 2;
const stopSpeed = 0.001;

export function bindRingDrag(
  canvas: HTMLCanvasElement,
  rotate: (dx: number, dy: number) => void,
  reducedMotion: MediaQueryList,
  signal: AbortSignal,
) {
  const pending = new Vector2();
  const velocity = new Vector2();
  let drag:
    | { id: number; x: number; y: number; t: number; movedAt: number }
    | undefined;
  let frame = 0;
  let previous = 0;

  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
    pending.set(0, 0);
    velocity.set(0, 0);
    if (drag && canvas.hasPointerCapture(drag.id))
      canvas.releasePointerCapture(drag.id);
    drag = undefined;
  }

  function tick(now: number) {
    const elapsed = Math.max(0, now - previous);
    previous = now;

    if (drag && now - drag.movedAt > 24) {
      velocity.multiplyScalar(Math.exp(-elapsed / idleVelocityTime));
    }

    const decay = Math.exp(-elapsed / (drag ? followTime : coastTime));
    const done = pending.length() * decay < stopSpeed;
    const fraction = done ? 1 : 1 - decay;
    rotate(pending.x * fraction, pending.y * fraction);
    pending.multiplyScalar(1 - fraction);
    frame = done && !drag ? 0 : requestAnimationFrame(tick);
  }

  function startLoop(now: number) {
    if (frame) return;
    previous = now;
    frame = requestAnimationFrame(tick);
  }

  function start(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    // Keep focus on the health button while manipulating the ring.
    event.preventDefault();
    if (!canvas.hasAttribute("data-rotatable")) return;
    cancel();
    canvas.setPointerCapture(event.pointerId);
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      t: event.timeStamp,
      movedAt: event.timeStamp,
    };
    if (!reducedMotion.matches) startLoop(event.timeStamp);
  }

  function move(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return;
    const scale = Math.PI / canvas.clientHeight;
    const dx = (event.clientX - drag.x) * scale;
    const dy = (event.clientY - drag.y) * scale;
    const dt = Math.max(1, event.timeStamp - drag.t);
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.t = event.timeStamp;
    drag.movedAt = event.timeStamp;
    if (reducedMotion.matches) {
      rotate(dx, dy);
      return;
    }
    pending.x += dx;
    pending.y += dy;
    const blend = 1 - Math.exp(-dt / velocityTime);
    velocity.x += (dx / dt - velocity.x) * blend;
    velocity.y += (dy / dt - velocity.y) * blend;
    startLoop(event.timeStamp);
  }

  function release(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    if (event.type === "pointercancel" || reducedMotion.matches) {
      cancel();
      return;
    }
    pending.x += velocity.x * coastTime;
    pending.y += velocity.y * coastTime;
    pending.clampLength(0, maxCoast);
    velocity.set(0, 0);
    if (pending.length() < stopSpeed) {
      pending.set(0, 0);
      cancelAnimationFrame(frame);
      frame = 0;
      return;
    }
    startLoop(event.timeStamp);
  }

  canvas.addEventListener("pointerdown", start, { signal });
  canvas.addEventListener("pointermove", move, { signal });
  canvas.addEventListener("pointerup", release, { signal });
  canvas.addEventListener("pointercancel", release, { signal });
  canvas.addEventListener("lostpointercapture", release, { signal });

  return cancel;
}
