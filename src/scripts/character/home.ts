import { MathUtils, type OrthographicCamera } from "three";
import type { buildCharacter } from "./build";

export function homeMotion(
  { head, body, eyes }: ReturnType<typeof buildCharacter>,
  canvas: HTMLCanvasElement,
  camera: OrthographicCamera,
  invalidate: () => void,
  signal: AbortSignal,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let yaw = 0;
  let pitch = 0;
  let lastFrame = 0;
  let blinkStart: number | undefined;
  let timer = 0;

  function scheduleBlink() {
    timer = window.setTimeout(
      () => {
        blinkStart = performance.now();
        invalidate();
      },
      MathUtils.randInt(2600, 6200),
    );
  }

  function resetGaze() {
    yaw = pitch = 0;
    invalidate();
  }

  function syncMotion() {
    clearTimeout(timer);
    blinkStart = undefined;
    if (reduced.matches || document.hidden) resetGaze();
    else scheduleBlink();
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      if (reduced.matches || event.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      // Use the resting eye line so the moving head doesn't shift its own target.
      const eyeY = eyes.children[0].position.y;
      const eyeLine =
        (camera.position.y + camera.top - eyeY) / (camera.top - camera.bottom);
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height * eyeLine);
      yaw = 0.48 * Math.tanh(dx / (innerWidth * 0.32));
      pitch = 0.18 * Math.tanh(dy / (innerHeight * 0.27));
      invalidate();
    },
    { signal },
  );
  document.documentElement.addEventListener("pointerleave", resetGaze, {
    signal,
  });
  window.addEventListener("blur", resetGaze, { signal });
  document.addEventListener("visibilitychange", syncMotion, { signal });
  reduced.addEventListener("change", syncMotion, { signal });
  signal.addEventListener("abort", () => clearTimeout(timer));
  syncMotion();

  return (time: number) => {
    const dt = MathUtils.clamp((time - lastFrame) / 1000, 0, 1 / 30);
    lastFrame = time;
    function approach(current: number, target: number, speed: number) {
      if (reduced.matches || Math.abs(target - current) < 0.001) return target;
      invalidate();
      return MathUtils.damp(current, target, speed, dt);
    }
    head.rotation.y = approach(head.rotation.y, yaw, 10);
    head.rotation.x = approach(head.rotation.x, pitch, 10);
    body.rotation.y = approach(body.rotation.y, yaw * 0.2, 6);

    let closed = 0;
    if (blinkStart !== undefined) {
      const elapsed = time - blinkStart;
      if (elapsed < 200) {
        closed =
          MathUtils.smoothstep(elapsed, 0, 70) -
          MathUtils.smoothstep(elapsed, 95, 200);
        invalidate();
      } else {
        blinkStart = undefined;
        scheduleBlink();
      }
    }
    for (const eye of eyes.children) eye.scale.y = 1 - 0.92 * closed;
  };
}
