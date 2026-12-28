import type { Vector2 as Point } from "three";
import type { createCube, Move } from "./model";
import type { createView } from "./view";

const { Vector2 } = await import("three");

type Cube = ReturnType<typeof createCube>;
type View = ReturnType<typeof createView>;
type Candidate = NonNullable<ReturnType<View["pick"]>>[number];

export interface Preview {
  pivot: ReturnType<Cube["begin"]>;
  progress: number;
}

export function bindDrag(
  canvas: HTMLCanvasElement,
  cube: Cube,
  view: View,
  busy: () => boolean,
  release: (preview: Preview, move?: Move) => void,
  signal: AbortSignal,
) {
  let drag:
    | {
        id: number;
        start: Point;
        candidates: Candidate[] | undefined;
        turn?: Preview & { slice: Candidate };
      }
    | undefined;

  function start(event: PointerEvent) {
    if (drag || busy() || !event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    const { pointerId, clientX, clientY } = event;
    canvas.setPointerCapture(pointerId);
    drag = {
      id: pointerId,
      start: new Vector2(clientX, clientY),
      candidates: view.pick(clientX, clientY),
    };
  }

  function move(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return;
    const point = new Vector2(event.clientX, event.clientY);
    const delta = point.clone().sub(drag.start);
    if (!drag.candidates) {
      view.orbit(delta.x, delta.y);
      drag.start.copy(point);
      return;
    }
    if (!drag.turn) {
      if (delta.length() < 6) return;
      const slice = drag.candidates.reduce((a, b) =>
        Math.abs(delta.dot(a.direction)) > Math.abs(delta.dot(b.direction))
          ? a
          : b,
      );
      drag.turn = { slice, pivot: cube.begin(slice), progress: 0 };
    }
    const turn = drag.turn;
    const travel =
      delta.dot(turn.slice.direction) / (canvas.clientHeight * 0.42);
    turn.progress = Math.max(-1, Math.min(1, travel));
    turn.pivot.rotate(turn.progress);
    view.draw();
  }

  function end(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return;
    const { turn } = drag;
    drag = undefined;
    if (!turn) return;
    if (event.type !== "pointerup" || Math.abs(turn.progress) < 0.08) {
      release(turn);
      return;
    }
    const { axis, layer } = turn.slice;
    release(turn, { axis, layer, direction: turn.progress > 0 ? 1 : -1 });
  }

  canvas.addEventListener("pointerdown", start, { signal });
  // Chromium can suppress the next button click after a fast touch swipe.
  // Leave the canvas gesture entirely to the pointer handlers.
  canvas.addEventListener(
    "touchstart",
    (event) => {
      event.preventDefault();
    },
    {
      passive: false,
      signal,
    },
  );
  canvas.addEventListener("pointermove", move, { signal });
  canvas.addEventListener("pointerup", end, { signal });
  canvas.addEventListener("pointercancel", end, { signal });
  canvas.addEventListener("lostpointercapture", end, { signal });
  signal.addEventListener("abort", () => {
    if (drag && canvas.hasPointerCapture(drag.id))
      canvas.releasePointerCapture(drag.id);
  });
  return () => Boolean(drag);
}
