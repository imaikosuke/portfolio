import { faces } from "../data/cube";
import { bindDrag, type Preview } from "./cube/drag";
import { introDuration, introMoves, introProgress } from "./cube/intro";
import {
  createCube,
  faceMove,
  inverse,
  scramble,
  type Move,
} from "./cube/model";
import { createView } from "./cube/view";

const { Scene } = await import("three");

type Playback = "intro" | "turn" | "scramble" | "solve";

export function prepareCube(root: HTMLElement, signal: AbortSignal) {
  const canvas = root.querySelector("canvas");
  const timer = root.querySelector<HTMLElement>('[role="timer"]');
  const mix = root.querySelector<HTMLButtonElement>('[data-action="scramble"]');
  const solve = root.querySelector<HTMLButtonElement>('[data-action="solve"]');
  if (!canvas || !timer || !mix || !solve)
    throw new Error("Missing cube controls");

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = new Scene();
  const cube = createCube(scene);
  const showIntro = !reducedMotion.matches;
  if (showIntro) {
    // Prepare the opening pose before the renderer paints its first frame.
    for (const step of introMoves.toReversed().map(inverse)) {
      cube.begin(step).finish(step.direction);
    }
  }
  signal.addEventListener("abort", cube.dispose);
  const view = createView(canvas, scene, signal);
  return async () => {
    view.resize();
    const history: Move[] = [];
    let frame = 0;
    let timeout = 0;

    const sync = (busy: boolean) => {
      root.ariaBusy = String(busy);
      mix.disabled = busy;
      solve.disabled = busy || !history.length;
    };

    const play = (moves: Move[], mode: Playback, drag?: Preview) => {
      const intro = mode === "intro";
      const from = drag?.progress ?? 0;
      const turnDuration =
        245 * Math.sqrt(Math.abs((moves[0]?.direction ?? 0) - from));
      const start = performance.now();
      let index = 0;
      let pivot = drag?.pivot;
      sync(true);

      function progress(elapsed: number) {
        if (mode === "intro") return introProgress(index, elapsed);
        const duration = { turn: turnDuration, scramble: 94, solve: 126 }[mode];
        const local = elapsed - index * duration;
        if (local >= duration) return 1;
        const t = local / duration;
        return drag ? 1 - (1 - t) ** 3 : t * t * (3 - 2 * t);
      }

      function advance(elapsed: number, skip: boolean) {
        while (index < moves.length || pivot) {
          const amount = skip ? 1 : progress(elapsed);
          if (amount === 0) return false;
          const move = moves[index];
          if (!pivot && move) pivot = cube.begin(move);
          if (!pivot) break;
          const end = move?.direction ?? 0;
          if (amount < 1) {
            pivot.rotate(from + (end - from) * amount);
            return false;
          }
          pivot.finish(end);
          pivot = undefined;
          index++;
        }
        return true;
      }

      // Use the same absolute clock for the timer and all turns. Finish every
      // skipped quarter-turn before drawing the current one after a slow frame.
      const tick = () => {
        const elapsed = performance.now() - start;
        const skip = reducedMotion.matches;
        if (intro) view.setIntroView(skip ? introDuration : elapsed);
        if (intro && !skip) {
          const tenths = Math.floor(Math.min(elapsed, introDuration) / 100);
          const label = (tenths / 10).toFixed(1) + "s";
          if (timer.textContent !== label) timer.textContent = label;
          timer.hidden = false;
        }

        const complete = advance(elapsed, skip);
        view.draw();
        if (!complete) {
          frame = requestAnimationFrame(tick);
          return;
        }

        if (intro) {
          clearTimeout(timeout);
          if (skip) timer.hidden = true;
          else
            timeout = window.setTimeout(() => {
              timer.hidden = true;
            }, 1500);
        } else if (mode === "solve") history.length = 0;
        else history.push(...moves);
        sync(false);
      };
      // A busy renderer can delay the next animation frame past the deadline.
      if (intro)
        timeout = window.setTimeout(() => {
          cancelAnimationFrame(frame);
          tick();
        }, introDuration);
      tick();
    };

    const dragging = bindDrag(
      canvas,
      cube,
      view,
      () => root.ariaBusy === "true",
      (preview, move) => {
        play(move ? [move] : [], "turn", preview);
      },
      signal,
    );
    const locked = () => dragging() || root.ariaBusy === "true";

    mix.addEventListener(
      "click",
      () => {
        if (!locked()) play(scramble(), "scramble");
      },
      { signal },
    );
    solve.addEventListener(
      "click",
      () => {
        if (!locked()) play(history.toReversed().map(inverse), "solve");
      },
      { signal },
    );

    document.addEventListener(
      "keydown",
      (event) => {
        if (
          locked() ||
          event.repeat ||
          event.ctrlKey ||
          event.altKey ||
          event.metaKey ||
          event.isComposing ||
          event.defaultPrevented ||
          document.querySelector("#work-panel:not([inert]), .nav.is-open") ||
          (event.target instanceof HTMLElement &&
            (event.target.isContentEditable ||
              event.target.matches("input, textarea, select")))
        )
          return;
        const face = faces.find((f) => f.key === event.key.toUpperCase());
        if (!face) return;
        event.preventDefault();
        play([faceMove(face, event.shiftKey)], "turn");
      },
      { signal },
    );

    signal.addEventListener("abort", () => {
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      timer.hidden = true;
    });
    sync(showIntro);
    root.inert = false;
    if (!showIntro) return;

    const entrance =
      root.closest("[data-badge-preview]")?.getAnimations() ?? [];
    await Promise.allSettled(entrance.map((animation) => animation.finished));
    if (signal.aborted) return;
    timeout = window.setTimeout(() => {
      play(introMoves, "intro");
    }, 600);
  };
}
