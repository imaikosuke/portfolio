import type { Scene } from "three";
import type { Axis } from "../../data/cube.ts";

const {
  Box3,
  DirectionalLight,
  HemisphereLight,
  PerspectiveCamera,
  PointLight,
  Raycaster,
  Vector2,
  Vector3,
  WebGLRenderer,
} = await import("three");

const axes: Axis[] = ["x", "y", "z"];
const radius = 12.6;
const home = new Vector3(7, 5.7, 9);
// Reframe the cross, the left/right insertions and the last layer. Keep the
// eye still between these changes so the turns remain easy to follow.
const introViews = [
  { start: 4900, end: 6750, eye: new Vector3(6, -5.8, 10) },
  { start: 7120, end: 8650, eye: new Vector3(9, 4.2, 6) },
  { start: 8850, end: 10_500, eye: new Vector3(-6.2, 5.4, 9) },
  { start: 12_800, end: 14_430, eye: new Vector3(6, 3.5, 10) },
  { start: 17_570, end: 19_200, eye: new Vector3(5, 12, 7) },
  { start: 21_500, end: 23_100, eye: new Vector3(9, 8.5, 6) },
  { start: 27_200, end: 29_240, eye: home },
];
const bounds = new Box3(
  new Vector3().setScalar(-1.48),
  new Vector3().setScalar(1.48),
);

export function createView(
  canvas: HTMLCanvasElement,
  scene: Scene,
  signal: AbortSignal,
) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(2);
  const camera = new PerspectiveCamera(27, 1, 0.1, 50);
  const raycaster = new Raycaster();
  const key = new PointLight(0xfff9ef, 85);
  key.position.set(-4, 4, 5);
  const fill = new PointLight(0xf1f5ff, 54);
  fill.position.set(6, 1, 2);
  const rim = new DirectionalLight(0xe5efff, 1.12);
  rim.position.set(-1, 4, -4);
  const glint = new DirectionalLight(0xffffff, 0.1);
  glint.position.set(-7, -3, 6.15);
  scene.add(
    camera,
    new HemisphereLight(0xffffff, 0xe1e8ff, 1.22),
    key,
    fill,
    rim,
    glint,
  );

  function draw() {
    renderer.render(scene, camera);
  }

  function setIntroView(elapsed: number) {
    let previous = home;
    for (const { start, end, eye } of introViews) {
      if (elapsed < start) break;
      if (elapsed < end) {
        const t = (elapsed - start) / (end - start);
        camera.position
          .lerpVectors(previous, eye, t * t * (3 - 2 * t))
          .setLength(radius);
        camera.lookAt(0, 0, 0);
        return;
      }
      previous = eye;
    }
    camera.position.copy(previous).setLength(radius);
    camera.lookAt(0, 0, 0);
  }

  function orbit(dx: number, dy: number) {
    const angle = (Math.hypot(dx, dy) * Math.PI) / canvas.clientHeight;
    if (!angle) return;
    camera.rotateOnAxis(new Vector3(-dy, -dx, 0).normalize(), angle);
    camera.quaternion.normalize();
    camera.position.set(0, 0, radius).applyQuaternion(camera.quaternion);
    draw();
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.zoom = Math.min(1, camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }

  // Intersect the logical surface so the narrow gaps behave like the tiles.
  // Project both possible slice tangents into screen space at the hit point.
  function pick(x: number, y: number) {
    const rect = canvas.getBoundingClientRect();
    const cursor = new Vector2(
      (2 * (x - rect.left)) / rect.width - 1,
      1 - (2 * (y - rect.top)) / rect.height,
    );
    raycaster.setFromCamera(cursor, camera);
    const hit = raycaster.ray.intersectBox(bounds, new Vector3());
    if (!hit) return;
    const face = axes.reduce((a, b) =>
      Math.abs(hit[a]) > Math.abs(hit[b]) ? a : b,
    );
    const normal = new Vector3();
    normal[face] = Math.sign(hit[face]);
    return axes
      .filter((axis) => axis !== face)
      .map((axis) => {
        const tangent = new Vector3();
        tangent[axis] = 1;
        const end = tangent.cross(normal).add(hit).project(camera);
        const direction = new Vector2(
          (end.x - cursor.x) * rect.width,
          (cursor.y - end.y) * rect.height,
        ).normalize();
        return { axis, layer: Math.round(hit[axis]), direction };
      });
  }

  setIntroView(0);
  draw();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener("webglcontextrestored", draw, { signal });
  signal.addEventListener("abort", () => {
    observer.disconnect();
    renderer.dispose();
  });
  return { draw, resize, orbit, pick, setIntroView };
}
