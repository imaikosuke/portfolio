import * as THREE from "three";
import { bandGeometry, polishedSilver } from "./oura-ring/band";
import { bindRingDrag } from "./oura-ring/drag";
import { addSensors } from "./oura-ring/sensors";

const turns = 3;
const duration = 2400;

export function createRing(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-13.2, 13.2, 11, -11, 1, 70);
  camera.position.z = 35;
  camera.rotation.z = 0.62;

  const ring = new THREE.Group();
  const band = bandGeometry();
  const silver = polishedSilver();
  ring.add(new THREE.Mesh(band, silver));
  const disposeSensors = addSensors(ring, silver);
  scene.add(ring);

  const events = new AbortController();
  const { signal } = events;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const screenUp = new THREE.Vector3(0, 1, 0).applyQuaternion(
    camera.quaternion,
  );
  let frame = 0;

  function draw() {
    renderer.render(scene, camera);
  }

  // Rotate about the screen axis perpendicular to the drag, accounting for
  // camera roll so that horizontal drags stay horizontal from every angle.
  const axis = new THREE.Vector3();
  function rotate(dx: number, dy: number) {
    const angle = Math.hypot(dx, dy);
    if (!angle) return;
    axis.set(dy, dx, 0).normalize().applyQuaternion(camera.quaternion);
    ring.rotateOnWorldAxis(axis, angle);
    draw();
  }

  const cancelDrag = bindRingDrag(canvas, rotate, reducedMotion, signal);
  canvas.addEventListener("webglcontextrestored", draw, { signal });

  function stop() {
    cancelAnimationFrame(frame);
    cancelDrag();
    canvas.removeAttribute("data-rotatable");
  }

  function play() {
    stop();
    const start = performance.now();
    function tick(now: number) {
      const t = reducedMotion.matches
        ? 1
        : THREE.MathUtils.clamp((now - start) / duration, 0, 1);
      // Start moving immediately, leaving the circular silhouette visible
      // during the fade-in. Tilt into the reference pose on the last turn.
      const remaining = turns * (1 - t) ** 2 * (1 + 1.4 * t);
      const upright = THREE.MathUtils.smoothstep(remaining, 0, 1);
      ring.rotation.set(
        THREE.MathUtils.lerp(-0.52, -Math.PI / 2, upright),
        0,
        0,
      );
      ring.rotateOnWorldAxis(screenUp, -remaining * 2 * Math.PI);
      draw();
      if (t < 1) frame = requestAnimationFrame(tick);
      else canvas.setAttribute("data-rotatable", "");
    }
    tick(start);
  }

  draw();
  return {
    play,
    stop,
    rotate(dx: number, dy: number) {
      if (!canvas.hasAttribute("data-rotatable")) return;
      cancelDrag();
      rotate(dx, dy);
    },
    dispose() {
      stop();
      events.abort();
      disposeSensors();
      silver.dispose();
      band.dispose();
      renderer.dispose();
    },
  };
}
