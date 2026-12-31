import {
  colors,
  heightOf,
  shapes,
  studHeight,
  type Brick,
} from "../../data/lego.ts";
import type { Build } from "../../data/lego/kit.ts";
import { createAssembly, cues } from "./assembly.ts";
import { createPlayer } from "./player.ts";
import { inventory, placeBuild } from "./build.ts";
import { pack } from "./carton.ts";
import { afterPaint, printBox, studio } from "./studio.ts";
import { createBricks } from "./model.ts";
import { samples } from "./samples.ts";

const { Box3, Vector3 } = await import("three");

function required(selector: string) {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error("Missing " + selector);
  return element;
}

function sizeOf(brick: Brick) {
  return Math.hypot(brick.length, brick.width, heightOf(brick) + studHeight);
}

// Produce the whole contact sheet in one render and reuse the same WebGL
// context for the interactive view.
function thumbnails(view: ReturnType<typeof studio>) {
  const sheet = createBricks(samples, "close");
  const columns = 4;
  const rows = Math.ceil(samples.length / columns);
  const tiles = document.querySelectorAll<HTMLCanvasElement>(
    "[data-sample] canvas",
  );
  const tile = tiles[0];
  if (!tile) return;
  const { width, height } = tile;
  const aspect = width / height;
  for (const [i, piece] of sheet.pieces.entries()) {
    const brick = samples[i];
    if (!brick) continue;
    piece.position.set(
      ((i % columns) - (columns - 1) / 2) * aspect,
      (rows - 1) / 2 - Math.floor(i / columns),
      0,
    );
    piece.rotation.set(0.5, -0.6, 0);
    const scale = Math.min(1.26 / sizeOf(brick), 0.47);
    piece.scale.setScalar(scale);
    piece.translateY((-(heightOf(brick) + 0.12) * scale) / 2);
  }
  sheet.sync();
  view.scene.add(sheet.group);
  const photo = view.snapshot(width * columns, height * rows, rows, false);
  tiles.forEach((target, i) => {
    target
      .getContext("2d")
      ?.drawImage(
        photo,
        (i % columns) * width,
        Math.floor(i / columns) * height,
        width,
        height,
        0,
        0,
        width,
        height,
      );
  });
  sheet.group.removeFromParent();
  sheet.dispose();
}

function isColor(value: string | undefined): value is keyof typeof colors {
  return value !== undefined && Object.hasOwn(colors, value);
}

type Mode = Build | "one" | "set" | "box" | "story";

function readMode(value: string | undefined): Mode {
  return value === "story" ||
    value === "box" ||
    value === "plane" ||
    value === "robot" ||
    value === "set"
    ? value
    : "one";
}

function openingSlider() {
  const input = required(".fold input");
  if (!(input instanceof HTMLInputElement))
    throw new Error("Missing opening slider");
  return input;
}

function timestamp(t: number) {
  return "0:" + String(Math.floor(t)).padStart(2, "0");
}

// The development lab can scrub individual frames for inspection.
function previewPlayer(
  controls: HTMLElement,
  title: HTMLElement,
  draw: () => void,
  signal: AbortSignal,
) {
  const button = controls.querySelector("button");
  const slider = controls.querySelector("input");
  const clock = controls.querySelector("span");
  if (!button || !slider || !clock)
    throw new Error("Missing playback controls");
  slider.max = String(cues.end);

  const player = createPlayer(() => {
    const { chapter, time, playing, ended } = player;
    if (title.textContent !== chapter) title.textContent = chapter;
    slider.value = String(time);
    const label = timestamp(time) + " / " + timestamp(cues.end);
    if (clock.textContent !== label) clock.textContent = label;
    const description = chapter + " " + timestamp(time);
    if (slider.getAttribute("aria-valuetext") !== description)
      slider.setAttribute("aria-valuetext", description);
    const action = playing ? "一時停止" : ended ? "もう一度" : "再生";
    if (button.textContent !== action) button.textContent = action;
    draw();
  }, signal);
  button.addEventListener("click", player.toggle, { signal });
  slider.addEventListener(
    "input",
    () => {
      player.seek(slider.valueAsNumber);
    },
    { signal },
  );
  return player;
}

function mount(canvas: HTMLCanvasElement) {
  const view = studio(canvas);
  let catalogReady = false;
  function ensureCatalog() {
    if (catalogReady) return;
    catalogReady = true;
    // Keep the first catalogue paint off the GPU readback path.
    void afterPaint()
      .then(() => {
        if (events.signal.aborted) return;
        const hidden = [parts.group, carton?.group, assembly?.group].flatMap(
          (object) => (object ? [object] : []),
        );
        const visibility = hidden.map((object) => object.visible);
        for (const object of hidden) object.visible = false;
        thumbnails(view);
        hidden.forEach((object, index) => {
          object.visible = visibility[index] ?? false;
        });
        draw();
      })
      .catch((error: unknown) => {
        console.warn("Could not print the catalogue", error);
      });
  }
  const modes = document.querySelectorAll<HTMLButtonElement>("[data-mode]");
  const angles = document.querySelectorAll<HTMLButtonElement>("[data-angle]");
  const sides = document.querySelectorAll<HTMLButtonElement>("[data-side]");
  const swatches = document.querySelectorAll<HTMLButtonElement>("[data-color]");
  const buttons = document.querySelectorAll<HTMLButtonElement>("[data-sample]");
  const catalog = required(".catalog");
  const palette = required(".palette");
  const title = required("[data-title]");
  const number = required("[data-number]");
  const play = required("[data-motion]");
  const fold = required("[data-fold]");
  const slider = openingSlider();
  const events = new AbortController();
  const controls = required("[data-player]");
  const player = previewPlayer(controls, title, draw, events.signal);
  let assembly: ReturnType<typeof createAssembly> | undefined;
  const first = samples[0];
  if (!first) throw new Error("Missing sample");
  let brick: Brick = first;
  let index = 0;
  let mode: Mode = "one";
  let frameBuild: ReturnType<typeof placeBuild> | undefined;
  let parts = createBricks([brick], "close");
  let subject = parts.group;
  let carton: ReturnType<typeof printBox> | undefined;
  let progress = 0;
  let frame = 0;
  let elapsed = 0;
  const bounds = new Box3();
  const extent = new Vector3();

  function draw() {
    const set = mode === "set";
    const ratio = view.software
      ? 1
      : set || player.playing
        ? Math.min(1.5, window.devicePixelRatio)
        : 2;
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (!width || !height) return;
    if (frameBuild) {
      view.drawFramed(frameBuild(), width, height);
      return;
    }
    // Keep the entire part (or the grid's furthest corner) visible while turning.
    if (set) extent.set(202, 7, 185);
    else extent.set(brick.length, heightOf(brick) + studHeight, brick.width);
    bounds.setFromCenterAndSize(parts.group.position, extent);
    parts.group.updateMatrix();
    bounds.applyMatrix4(parts.group.matrix).getSize(extent);
    const size = sizeOf(brick);
    const span = Math.max(
      set ? 173 : 0.94 * size,
      ((set ? 215 : 1.24 * size) * height) / width,
      1.07 * extent.y,
      (1.07 * extent.x * height) / width,
    );
    view.draw(width, height, span, !set);
  }

  function pose(time: number) {
    for (const [i, piece] of parts.pieces.entries()) {
      const x = (i % 20) - 9.5;
      const z = Math.floor(i / 20) - 9.5;
      const wave = Math.sin(time * 0.0026 + Math.hypot(x, z) * 0.72);
      piece.position.set(x * 10.1, wave * 1.2, z * 9.2);
      piece.rotation.set(0.06 * wave, -0.22 + 0.24 * wave, 0.16 * wave);
    }
    parts.sync();
  }

  function orient(bottom = false) {
    const set = mode === "set";
    const pitch = set ? 1.07 : bottom ? 0.95 : 0.53;
    parts.group.rotation.set(bottom ? -pitch : pitch, set ? 0 : -0.6, 0);
    for (const side of sides)
      side.ariaPressed = String((side.dataset.side === "bottom") === bottom);
    draw();
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    play.textContent = "動かす";
  }

  function angle(index: number) {
    const home =
      mode === "box"
        ? [1.01, -0.275]
        : mode === "plane"
          ? [0.53, -0.82]
          : [0.21, -0.37];
    const [pitch = 0, yaw = 0] =
      [
        home,
        [0, 0],
        [0, -Math.PI / 2],
        [Math.PI / 2, 0],
        [0, Math.PI],
        [-Math.PI / 2, 0],
      ][index] ?? home;
    subject.rotation.set(pitch, yaw, 0);
    angles.forEach((button, i) => {
      button.ariaPressed = String(i === index);
    });
    draw();
  }

  function openBox(value: number) {
    progress = value;
    if (carton && mode === "box") {
      carton.fold(progress);
      parts.group.visible = progress > 0;
      slider.value = String(Math.round(progress * 100));
      fold.textContent = progress < 0.5 ? "箱を開く" : "箱を閉じる";
    }
  }

  function leaveMode() {
    pause();
    player.pause();
    if (assembly) {
      assembly.dispose();
      assembly = undefined;
      view.scene.add(parts.group);
    }
    if (mode === "box") {
      carton?.group.removeFromParent();
      view.scene.add(parts.group);
      parts.group.visible = true;
    }
  }

  function select(next: Mode, keepRotation = false) {
    leaveMode();
    const rotation = keepRotation ? parts.group.rotation : undefined;
    const single = next === "one";
    if (single || mode === "one") {
      parts.dispose();
      parts = single
        ? createBricks([brick], "close")
        : createBricks(inventory, "set");
      view.scene.add(parts.group);
    }
    mode = next;
    parts.group.position.set(0, 0, 0);
    parts.group.scale.setScalar(1);
    subject = parts.group;
    if (mode === "story") {
      carton ??= printBox(view, parts);
      const story = createAssembly(parts, carton);
      assembly = story;
      subject = story.group;
      view.scene.add(subject);
      frameBuild = () => story.seek(player.time);
    } else if (mode === "box") {
      carton ??= printBox(view, parts);
      pack(parts);
      carton.body.add(parts.group);
      subject = carton.group;
      view.scene.add(subject);
      subject.scale.setScalar(0.069);
      frameBuild = carton.frame;
      openBox(0);
    } else
      frameBuild =
        mode === "plane" || mode === "robot"
          ? placeBuild(parts, mode)
          : undefined;
    display();
    if (mode === "story") {
      player.start();
    } else if (rotation) {
      parts.group.rotation.copy(rotation);
      draw();
    } else if (frameBuild) angle(0);
    else orient();
    finishPrint();
  }

  function finishPrint() {
    if (!carton) return;
    if (carton.ready) {
      canvas.dataset.printed = "true";
      return;
    }
    const pending = carton;
    void afterPaint()
      .then(() => {
        if (events.signal.aborted || pending.ready) return;
        pending.photograph();
        draw();
        canvas.dataset.printed = "true";
      })
      .catch((error: unknown) => {
        console.warn("Could not print the carton", error);
      });
  }

  function display() {
    catalog.hidden = mode !== "one";
    palette.hidden = mode !== "one";
    play.hidden = mode !== "set";
    required(".fold").hidden = mode !== "box";
    controls.hidden = mode !== "story";
    canvas.setAttribute(
      "aria-label",
      mode === "story" ? "再生・一時停止" : "ドラッグまたは矢印キーで回転",
    );
    const reset = required("[data-reset]");
    reset.title = mode === "story" ? "最初に戻す" : "向きをリセット";
    reset.setAttribute("aria-label", reset.title);
    required("[data-angles]").hidden = !frameBuild || mode === "story";
    required("[data-sides]").hidden = Boolean(frameBuild);
    if (frameBuild) {
      number.textContent = String(inventory.length) + " PIECES";
      if (mode !== "story")
        title.textContent =
          mode === "box"
            ? "パッケージ"
            : mode === "plane"
              ? "飛行機"
              : "ロボット";
    } else if (mode === "set") {
      elapsed = 0;
      pose(0);
      number.textContent = "20 × 20";
      title.textContent = "400個のブロック";
    } else {
      parts.pieces[0]?.position.setY(
        -(heightOf(brick) + (brick.kind === "tile" ? 0 : studHeight)) / 2,
      );
      parts.sync();
      number.textContent =
        String(index + 1).padStart(2, "0") + " / " + String(samples.length);
      title.textContent =
        shapes[brick.kind] +
        " " +
        String(brick.width) +
        " × " +
        String(brick.length);
    }
    if (mode === "one") ensureCatalog();
    for (const button of modes)
      button.ariaPressed = String(button.dataset.mode === mode);
    for (const swatch of swatches)
      swatch.ariaPressed = String(swatch.dataset.color === brick.color);
    buttons.forEach((button, i) => {
      button.ariaPressed = String(i === index);
    });
  }

  for (const button of modes)
    button.addEventListener("click", () => {
      select(readMode(button.dataset.mode));
      history.replaceState(null, "", "#" + mode);
    });
  angles.forEach((button, i) => {
    button.addEventListener("click", () => {
      angle(i);
    });
  });
  for (const side of sides)
    side.addEventListener("click", () => {
      orient(side.dataset.side === "bottom");
    });
  required("[data-reset]").addEventListener("click", () => {
    if (mode === "story") player.seek(0);
    else if (frameBuild) angle(0);
    else orient();
  });
  buttons.forEach((button, i) => {
    button.addEventListener("click", () => {
      const sample = samples[i];
      if (!sample) return;
      index = i;
      brick = sample;
      select("one");
      if (canvas.getBoundingClientRect().top < 0)
        canvas.scrollIntoView({ block: "center" });
    });
  });
  for (const swatch of swatches)
    swatch.addEventListener("click", () => {
      const color = swatch.dataset.color;
      if (!isColor(color)) return;
      brick = { ...brick, color };
      select("one", true);
    });

  slider.addEventListener("input", () => {
    pause();
    openBox(slider.valueAsNumber / 100);
    draw();
  });
  fold.addEventListener("click", () => {
    pause();
    const from = progress,
      to = from < 0.5 ? 1 : 0;
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 1600 * Math.abs(to - from);
    const start = performance.now();
    function tick(now: number) {
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      openBox(from + (to - from) * t);
      draw();
      frame = t < 1 ? requestAnimationFrame(tick) : 0;
    }
    tick(start);
  });
  play.addEventListener("click", () => {
    if (frame) {
      pause();
      return;
    }
    play.textContent = "停止";
    let last = performance.now();
    function tick(now: number) {
      elapsed += now - last;
      last = now;
      pose(elapsed);
      draw();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  });

  canvas.addEventListener("click", () => {
    if (mode === "story") player.toggle();
  });
  canvas.addEventListener("keydown", (event) => {
    if (mode === "story" && (event.key === " " || event.key === "Enter")) {
      event.preventDefault();
      if (!event.repeat) player.toggle();
    }
  });
  bindRotation(canvas, (x, y) => {
    if (mode === "story") return;
    subject.rotation.y += x;
    subject.rotation.x += y;
    for (const side of frameBuild ? angles : sides) side.ariaPressed = "false";
    draw();
  });
  view.scene.add(parts.group);
  const currentMode = () => readMode(location.hash.slice(1) || "story");
  const initial = currentMode();
  if (initial !== "one") select(initial);
  else {
    display();
    orient();
  }

  window.addEventListener(
    "hashchange",
    () => {
      select(currentMode());
    },
    { signal: events.signal },
  );
  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  canvas.addEventListener("webglcontextrestored", draw);
  window.addEventListener(
    "pagehide",
    (event) => {
      if (event.persisted) return;
      leaveMode();
      events.abort();
      observer.disconnect();
      parts.dispose();
      carton?.dispose();
      view.dispose();
    },
    { signal: events.signal },
  );
}

function bindRotation(
  canvas: HTMLCanvasElement,
  rotate: (x: number, y: number) => void,
) {
  let x = 0;
  let y = 0;
  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    x = event.clientX;
    y = event.clientY;
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!canvas.hasPointerCapture(event.pointerId)) return;
    const radians = Math.PI / canvas.clientHeight;
    rotate((event.clientX - x) * radians, (event.clientY - y) * radians);
    x = event.clientX;
    y = event.clientY;
  });
  canvas.addEventListener("keydown", (event) => {
    const step = Math.PI / 12;
    if (
      !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
    )
      return;
    event.preventDefault();
    rotate(
      event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0,
      event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0,
    );
  });
}

try {
  const canvas = required("[data-view]");
  if (!(canvas instanceof HTMLCanvasElement)) throw new Error("Missing canvas");
  mount(canvas);
} catch (error: unknown) {
  required('[role="alert"]').hidden = false;
  console.warn("Could not display brick preview", error);
}
