import { createAssembly } from "./assembly.ts";
import { inventory } from "./build.ts";
import { bindStoryInput } from "./gestures.ts";
import { createBricks } from "./model.ts";
import { createPlayer } from "./player.ts";
import { afterPaint, printBox, studio } from "./studio.ts";

function isAborted(signal: AbortSignal) {
  return signal.aborted;
}

export function prepareLego(root: HTMLElement, signal: AbortSignal) {
  const canvas = root.querySelector("canvas");
  const chapter = root.querySelector<HTMLElement>("[data-chapter]");
  if (!canvas || !chapter) throw new Error("Missing brick animation");

  const view = studio(canvas);
  signal.addEventListener("abort", view.dispose);
  const parts = createBricks(inventory, "set");
  signal.addEventListener("abort", parts.dispose);
  view.scene.add(parts.group);
  const carton = printBox(view, parts);
  signal.addEventListener("abort", carton.dispose);
  const story = createAssembly(parts, carton);
  signal.addEventListener("abort", story.dispose);
  view.scene.add(story.group);

  // The desktop preview has no layout until selected. Warm the shaders
  // with a small frame, then use the actual dimensions on activation.
  view.drawFramed(story.seek(0), 128, 96);
  // Never block an early click on the synchronous GPU readback.
  let started = false;
  if (
    !view.software &&
    !carton.ready &&
    typeof window.requestIdleCallback === "function"
  ) {
    window.requestIdleCallback(() => {
      if (!signal.aborted && !started) carton.photograph();
    });
  }

  return async () => {
    started = true;
    const draw = () => {
      if (chapter.textContent !== player.chapter)
        chapter.textContent = player.chapter;
      const action = player.playing
        ? "一時停止"
        : player.ended
          ? "もう一度再生"
          : "再生";
      const label = "レゴのアニメーションを" + action;
      if (canvas.ariaLabel !== label) canvas.ariaLabel = label;
      const ratio = view.software
        ? 1
        : player.playing
          ? Math.min(window.devicePixelRatio, 1.5)
          : 2;
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (width && height)
        view.drawFramed(story.seek(player.time), width, height);
    };
    const player = createPlayer(draw, signal);

    const resize = new ResizeObserver(draw);
    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (entry) player.setInView(entry.intersectionRatio >= 0.4);
      },
      { threshold: 0.4 },
    );
    signal.addEventListener("abort", () => {
      resize.disconnect();
      visibility.disconnect();
    });
    resize.observe(canvas);
    visibility.observe(canvas);
    bindStoryInput(
      canvas,
      { group: story.group, player, hit: view.hit, draw },
      signal,
    );
    canvas.addEventListener("webglcontextrestored", draw, { signal });

    // Show the printed box during the entrance. The opening only starts once
    // the desktop slide or the inline expansion has finished.
    player.seek(0);
    root.ariaBusy = "false";
    const entrance =
      root.closest("[data-badge-preview]")?.getAnimations() ?? [];
    await Promise.allSettled(entrance.map((animation) => animation.finished));
    if (signal.aborted) return;
    if (root.closest("#about-panel")) {
      const { top, bottom } = root.getBoundingClientRect();
      if (
        top < window.innerHeight &&
        bottom > 0 &&
        (top < 72 || bottom > window.innerHeight - 120)
      )
        root.scrollIntoView({ block: "center" });
    }
    root.inert = false;
    player.start();
    // Photograph the plane after the box is on screen. Software GL can spend
    // seconds on that readback, and the story should already be interactive.
    if (!carton.ready) {
      await afterPaint();
      if (isAborted(signal)) return;
      carton.photograph();
      draw();
    }
    canvas.dataset.printed = "true";
  };
}
