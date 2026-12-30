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
} = await import("three");
const { RoomEnvironment } =
  await import("three/addons/environments/RoomEnvironment.js");

export function studio(canvas: HTMLCanvasElement) {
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
  return { scene, draw, drawFramed, hit, dispose };
}

export function printBox(
  view: ReturnType<typeof studio>,
  canvas: HTMLCanvasElement,
  parts: ReturnType<typeof createBricks>,
) {
  const frame = placeBuild(parts, "plane");
  function capture(pitch: number, yaw: number, width: number) {
    parts.group.rotation.set(pitch, yaw, 0);
    const size = frame();
    const height = Math.ceil((width * size.y) / size.x);
    view.draw(width, height, size.y * 1.012, true);
    const photo = document.createElement("canvas");
    photo.width = width;
    photo.height = height;
    const context = photo.getContext("2d");
    if (!context) throw new Error("Cannot render the cover model");
    context.drawImage(canvas, 0, 0);
    return photo;
  }
  return createCarton(
    cartonPrint(
      capture(0.56, -0.8, 1536),
      capture(Math.PI / 2, 0, 1024),
      parts.pieces.length,
    ),
  );
}
