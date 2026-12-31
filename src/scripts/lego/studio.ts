import { placeBuild } from "./build.ts";
import { createCarton } from "./carton.ts";
import type { createBricks } from "./model.ts";
import { cartonPrint } from "./print.ts";

const {
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  OrthographicCamera,
  NeutralToneMapping,
  PCFShadowMap,
  PMREMGenerator,
  PointLight,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} = await import("three");
const { RoomEnvironment } =
  await import("three/addons/environments/RoomEnvironment.js");

function rendererLabel(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const label: unknown = debug
    ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
    : gl.getParameter(gl.RENDERER);
  return typeof label === "string" ? label : "";
}

function softwarePath() {
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
  if (!gl) return false;
  const software =
    /swiftshader|llvmpipe|softpipe|software|microsoft basic render/i.test(
      rendererLabel(gl),
    );
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return software;
}

export function afterPaint() {
  return new Promise<void>((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => {
      channel.port1.close();
      resolve();
    };
    channel.port2.postMessage(null);
  });
}

export function studio(canvas: HTMLCanvasElement) {
  // SwiftShader and similar software paths stall for seconds on large
  // multisampled buffers and GPU readbacks.
  const software = softwarePath();
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !software,
  });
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
  key.shadow.mapSize.set(software ? 512 : 1024, software ? 512 : 1024);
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

  function frame(
    width: number,
    height: number,
    span: number,
    shadows: boolean,
  ) {
    camera.top = span / 2;
    camera.bottom = -camera.top;
    camera.right = (camera.top * width) / height;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    // Software rasterizers spend most of a frame on the shadow map. Keep
    // shadows for the printed photographs, and skip them while drawing.
    renderer.shadowMap.enabled = shadows && !software;
  }

  function draw(width: number, height: number, span: number, shadows: boolean) {
    if (width <= 0 || height <= 0) return;
    if (canvas.width !== width || canvas.height !== height)
      renderer.setSize(width, height, false);
    frame(width, height, span, shadows);
    renderer.render(scene, camera);
  }

  // Copy through a render target so software GL does not stall on the
  // multisampled canvas, and so the visible drawing buffer stays put.
  function snapshot(
    width: number,
    height: number,
    span: number,
    shadows: boolean,
  ) {
    if (width <= 0 || height <= 0)
      throw new Error("Cannot capture an empty brick view");
    const target = new WebGLRenderTarget(width, height);
    const pixels = new Uint8Array(width * height * 4);
    frame(width, height, span, shadows);
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
    renderer.setRenderTarget(null);
    target.dispose();

    const photo = document.createElement("canvas");
    photo.width = width;
    photo.height = height;
    const context = photo.getContext("2d");
    if (!context) throw new Error("Cannot render the cover model");
    const image = context.createImageData(width, height);
    const stride = width * 4;
    for (let y = 0; y < height; y++) {
      const source = (height - 1 - y) * stride;
      image.data.set(pixels.subarray(source, source + stride), y * stride);
    }
    context.putImageData(image, 0, 0);
    return photo;
  }

  function drawFramed(
    size: { x: number; y: number },
    width: number,
    height: number,
  ) {
    draw(
      width,
      height,
      Math.max(size.y, (size.x * height) / width) * 1.075,
      true,
    );
  }

  function hit(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect();
    const pointer = new Vector2(
      (2 * (clientX - rect.left)) / rect.width - 1,
      1 - (2 * (clientY - rect.top)) / rect.height,
    );
    const ray = new Raycaster();
    ray.setFromCamera(pointer, camera);
    let found = false;
    scene.traverseVisible((object) => {
      if (found || !(object instanceof Mesh)) return;
      // The batches move between frames. Refresh their broad-phase bounds
      // only when picking, instead of doing it on every animation frame.
      if (object instanceof InstancedMesh) object.computeBoundingSphere();
      found = ray.intersectObject(object, false).length > 0;
    });
    return found;
  }

  function dispose() {
    reflection.dispose();
    key.shadow.dispose();
    renderer.dispose();
  }
  return { scene, draw, drawFramed, snapshot, hit, dispose, software };
}

let photos:
  | {
      plane: HTMLCanvasElement;
      top: HTMLCanvasElement;
      cover: number;
      back: number;
    }
  | undefined;

function blankPhoto() {
  const photo = document.createElement("canvas");
  photo.width = 2;
  photo.height = 2;
  return photo;
}

function remember(parts: ReturnType<typeof createBricks>) {
  return {
    position: parts.group.position.clone(),
    quaternion: parts.group.quaternion.clone(),
    scale: parts.group.scale.clone(),
    pieces: parts.pieces.map((piece) => ({
      position: piece.position.clone(),
      quaternion: piece.quaternion.clone(),
      scale: piece.scale.clone(),
    })),
  };
}

function restore(
  parts: ReturnType<typeof createBricks>,
  pose: ReturnType<typeof remember>,
) {
  parts.group.position.copy(pose.position);
  parts.group.quaternion.copy(pose.quaternion);
  parts.group.scale.copy(pose.scale);
  for (const [index, piece] of parts.pieces.entries()) {
    const saved = pose.pieces[index];
    if (!saved) continue;
    piece.position.copy(saved.position);
    piece.quaternion.copy(saved.quaternion);
    piece.scale.copy(saved.scale);
  }
  parts.sync();
}

export function printBox(
  view: ReturnType<typeof studio>,
  parts: ReturnType<typeof createBricks>,
) {
  const cover = view.software ? 512 : 1536;
  const back = view.software ? 384 : 1024;
  const cached =
    photos !== undefined && photos.cover === cover && photos.back === back;
  const printed = cartonPrint(
    photos && cached ? photos.plane : blankPhoto(),
    photos && cached ? photos.top : blankPhoto(),
    parts.pieces.length,
  );
  const carton = createCarton(printed.art);
  let ready = cached;

  function photograph() {
    if (ready) return;
    const pose = remember(parts);
    const parent = parts.group.parent;
    const partsVisible = parts.group.visible;
    const cartonVisible = carton.group.visible;
    // The packed story keeps the bricks hidden inside the box. Photograph
    // only the assembled plane, then put the live scene back.
    carton.group.visible = false;
    parts.group.visible = true;
    view.scene.add(parts.group);
    const frame = placeBuild(parts, "plane");
    function capture(pitch: number, yaw: number, width: number) {
      parts.group.rotation.set(pitch, yaw, 0);
      const size = frame();
      const height = Math.ceil((width * size.y) / size.x);
      return view.snapshot(width, height, size.y * 1.012, true);
    }
    photos = {
      plane: capture(0.56, -0.8, cover),
      top: capture(Math.PI / 2, 0, back),
      cover,
      back,
    };
    printed.refresh(photos.plane, photos.top);
    if (parent) parent.add(parts.group);
    else parts.group.removeFromParent();
    parts.group.visible = partsVisible;
    carton.group.visible = cartonVisible;
    restore(parts, pose);
    ready = true;
  }

  return {
    group: carton.group,
    body: carton.body,
    fold: carton.fold,
    frame: carton.frame,
    dispose: carton.dispose,
    photograph,
    get ready() {
      return ready;
    },
  };
}
