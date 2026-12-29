import {
  colors,
  heightOf,
  shapes,
  studHeight,
  type Brick,
} from "../../data/lego.ts";
import type { Build } from "../../data/lego/kit.ts";
import { inventory, placeBuild } from "./build.ts";
import { createBricks } from "./model.ts";
import { samples } from "./samples.ts";

const {
  Box3,
  DirectionalLight,
  HemisphereLight,
  OrthographicCamera,
  NeutralToneMapping,
  PCFShadowMap,
  PMREMGenerator,
  PointLight,
  Scene,
  Vector3,
  WebGLRenderer,
} = await import("three");
const { RoomEnvironment } =
  await import("three/addons/environments/RoomEnvironment.js");

function required(selector: string) {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error("Missing " + selector);
  return element;
}

function studio(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = NeutralToneMapping;
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 300);
  camera.position.z = 150;
  const scene = new Scene();
  const room = new RoomEnvironment();
  const generator = new PMREMGenerator(renderer);
  const reflection = generator.fromScene(room, 0.02, 0.1, 100, { size: 64 });
  generator.dispose();
  room.dispose();
  scene.environment = reflection.texture;
  scene.environmentIntensity = 0.18;
  const key = new DirectionalLight(0xfff9f4, 2.32);
  key.position.set(-5, 7, 4);
  key.shadow.camera.left = key.shadow.camera.bottom = -3;
  key.shadow.camera.right = key.shadow.camera.top = 3;
  key.shadow.camera.far = 28;
  key.shadow.camera.updateProjectionMatrix();
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.003;
  key.shadow.bias = -0.00012;
  key.shadow.radius = 2.5;
  renderer.shadowMap.type = PCFShadowMap;
  const rim = new PointLight(0xdceaff, 12);
  rim.position.set(1.2, 5.4, -3.9);
  const strip = new DirectionalLight(0xffffff, 0.34);
  strip.position.set(-3, -5, 2.6);
  const fill = new PointLight(0xeaf3ff, 5.5);
  fill.position.set(4.2, -0.9, 2);
  const bounce = new PointLight(0xfff8ec, 2.4);
  bounce.position.set(-3.6, -1.7, 1.7);
  scene.add(
    new HemisphereLight(0xfffeff, 0xd9e6ff, 0.74),
    key,
    bounce,
    rim,
    strip,
    fill,
  );

  function draw(width: number, height: number, span: number, shadows: boolean) {
    if (width <= 0 || height <= 0) return;
    if (canvas.width !== width || canvas.height !== height)
      renderer.setSize(width, height, false);
    camera.top = span / 2;
    camera.bottom = -camera.top;
    camera.right = (camera.top * width) / height;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    renderer.shadowMap.enabled = shadows;
    renderer.render(scene, camera);
  }

  function dispose() {
    reflection.dispose();
    key.shadow.dispose();
    renderer.dispose();
  }
  return { scene, draw, dispose };
}

function sizeOf(brick: Brick) {
  return Math.hypot(brick.length, brick.width, heightOf(brick) + studHeight);
}

// Produce the whole contact sheet in one render and reuse the same WebGL
// context for the interactive view.
function thumbnails(
  view: ReturnType<typeof studio>,
  canvas: HTMLCanvasElement,
) {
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
  view.draw(width * columns, height * rows, rows, false);
  tiles.forEach((target, i) => {
    target
      .getContext("2d")
      ?.drawImage(
        canvas,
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
  sheet.dispose();
}

function isColor(value: string | undefined): value is keyof typeof colors {
  return value !== undefined && Object.hasOwn(colors, value);
}

type Mode = Build | "one" | "set";

function readMode(value: string | undefined): Mode {
  return value === "plane" || value === "robot" || value === "set"
    ? value
    : "one";
}

function mount(canvas: HTMLCanvasElement) {
  const view = studio(canvas);
  thumbnails(view, canvas);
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
  const first = samples[0];
  if (!first) throw new Error("Missing sample");
  let brick: Brick = first;
  let index = 0;
  let mode: Mode = "one";
  let frameBuild: ReturnType<typeof placeBuild> | undefined;
  let parts = createBricks([brick], "close");
  let frame = 0;
  let elapsed = 0;
  const bounds = new Box3();
  const extent = new Vector3();

  function draw() {
    const set = mode === "set";
    const ratio = set ? Math.min(1.5, window.devicePixelRatio) : 2;
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (!width || !height) return;
    if (frameBuild) {
      const size = frameBuild();
      view.draw(
        width,
        height,
        Math.max(size.y, (size.x * height) / width) * 1.075,
        true,
      );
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
    const home = mode === "plane" ? [0.53, -0.82] : [0.21, -0.37];
    const [pitch = 0, yaw = 0] =
      [
        home,
        [0, 0],
        [0, -Math.PI / 2],
        [Math.PI / 2, 0],
        [0, Math.PI],
        [-Math.PI / 2, 0],
      ][index] ?? home;
    parts.group.rotation.set(pitch, yaw, 0);
    angles.forEach((button, i) => {
      button.ariaPressed = String(i === index);
    });
    draw();
  }

  function select(next: Mode, keepRotation = false) {
    pause();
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
    frameBuild =
      mode === "plane" || mode === "robot"
        ? placeBuild(parts, mode)
        : undefined;
    display();
    if (rotation) {
      parts.group.rotation.copy(rotation);
      draw();
    } else if (frameBuild) angle(0);
    else orient();
  }

  function display() {
    catalog.hidden = mode !== "one";
    palette.hidden = mode !== "one";
    play.hidden = mode !== "set";
    required("[data-angles]").hidden = !frameBuild;
    required("[data-sides]").hidden = Boolean(frameBuild);
    if (frameBuild) {
      number.textContent = String(inventory.length) + " PIECES";
      title.textContent = mode === "plane" ? "飛行機" : "ロボット";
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
    if (frameBuild) angle(0);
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

  bindRotation(canvas, (x, y) => {
    parts.group.rotation.y += x;
    parts.group.rotation.x += y;
    for (const side of frameBuild ? angles : sides) side.ariaPressed = "false";
    draw();
  });
  view.scene.add(parts.group);
  const currentMode = () =>
    readMode(
      location.hash.slice(1) ||
        (location.protocol === "file:" ? "plane" : "one"),
    );
  const initial = currentMode();
  if (initial !== "one") select(initial);
  else {
    display();
    orient();
  }
  const events = new AbortController();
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
      pause();
      if (event.persisted) return;
      events.abort();
      observer.disconnect();
      parts.dispose();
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
