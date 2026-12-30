import type { Group } from "three";
import type { createPlayer } from "./player.ts";

const { Vector3 } = await import("three");

interface StoryInput {
  group: Group;
  player: ReturnType<typeof createPlayer>;
  hit: (x: number, y: number) => boolean;
  draw: () => void;
}

export function bindStoryInput(
  canvas: HTMLCanvasElement,
  { group, player, hit, draw }: StoryInput,
  signal: AbortSignal,
) {
  let press:
    | { id: number; x: number; y: number; dragging: boolean; onModel: boolean }
    | undefined;
  const axis = new Vector3();

  function toggle() {
    if (player.ended) group.quaternion.identity();
    player.toggle();
  }

  function rotate(dx: number, dy: number) {
    const distance = Math.hypot(dx, dy);
    const size = Math.min(canvas.clientWidth, canvas.clientHeight);
    if (!distance || !size) return;
    // World axes follow the screen even after viewing the underside.
    axis.set(dy, dx, 0).normalize();
    group.rotateOnWorldAxis(axis, (Math.PI * distance) / size);
    group.quaternion.normalize();
    if (!player.playing) draw();
  }

  function start(event: PointerEvent) {
    if (press || !event.isPrimary || event.button !== 0) return;
    const { pointerId, clientX: x, clientY: y } = event;
    canvas.setPointerCapture(pointerId);
    press = { id: pointerId, x, y, dragging: false, onModel: hit(x, y) };
  }

  function move(event: PointerEvent) {
    if (press?.id !== event.pointerId) return;
    const dx = event.clientX - press.x;
    const dy = event.clientY - press.y;
    if (!press.dragging && Math.hypot(dx, dy) < 6) return;
    press.dragging = true;
    press.x = event.clientX;
    press.y = event.clientY;
    rotate(dx, dy);
  }

  function finish(event: PointerEvent) {
    if (press?.id !== event.pointerId) return;
    const tap =
      event.type === "pointerup" &&
      press.onModel &&
      !press.dragging &&
      Math.hypot(event.clientX - press.x, event.clientY - press.y) < 6;
    press = undefined;
    if (tap) toggle();
  }

  function keydown(event: KeyboardEvent) {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const step = Math.min(canvas.clientWidth, canvas.clientHeight) / 12;
    switch (event.key) {
      case "Enter":
      case " ":
        if (!event.repeat) toggle();
        break;
      case "Home":
        group.quaternion.identity();
        draw();
        break;
      case "ArrowLeft":
        rotate(-step, 0);
        break;
      case "ArrowRight":
        rotate(step, 0);
        break;
      case "ArrowUp":
        rotate(0, -step);
        break;
      case "ArrowDown":
        rotate(0, step);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  canvas.addEventListener("pointerdown", start, { signal });
  canvas.addEventListener("pointermove", move, { signal });
  canvas.addEventListener("pointerup", finish, { signal });
  canvas.addEventListener("pointercancel", finish, { signal });
  canvas.addEventListener("lostpointercapture", finish, { signal });
  canvas.addEventListener("keydown", keydown, { signal });
  canvas.addEventListener(
    "click",
    (event) => {
      // Assistive technology can activate the canvas without a pointer.
      if (event.detail === 0) toggle();
    },
    { signal },
  );
  signal.addEventListener("abort", () => {
    if (press && canvas.hasPointerCapture(press.id))
      canvas.releasePointerCapture(press.id);
  });
}
