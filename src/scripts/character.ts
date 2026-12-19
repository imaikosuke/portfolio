import * as THREE from "three";
import { buildCharacter } from "./character/build";
import { homeMotion } from "./character/home";

const views = { front: 0, side: -Math.PI / 2, back: Math.PI };
type View = keyof typeof views | "all";
const directions = ["front", "side", "back"] as const;
// The reference's side drawing shows a little of the front of the face.
// Keep an exact 90° profile available from the individual side button.
const sheet = [views.front, THREE.MathUtils.degToRad(-77), views.back];
// The Home portrait starts at the chest and leaves room above the egg.
const portraitBottom = 210;
const portraitHeight = 448;

function lighting(scene: THREE.Scene) {
  scene.add(new THREE.AmbientLight(0xfffefd, 1.14));
  scene.add(new THREE.HemisphereLight(0xfffbfa, 0xffefe8, 0.77));
  const key = new THREE.DirectionalLight(0xfffaf5, 1.78);
  key.position.set(-340, 830, 710);
  key.target.position.set(0, 320, 0);
  key.castShadow = true;
  const shadow = key.shadow;
  shadow.mapSize.set(1024, 1024);
  Object.assign(shadow.camera, {
    left: -250,
    right: 250,
    top: 380,
    bottom: -380,
    near: 200,
    far: 1600,
  });
  shadow.camera.updateProjectionMatrix();
  shadow.normalBias = 1.1;
  shadow.bias = -0.0003;
  shadow.radius = 3;
  shadow.intensity = 0.62;
  const rim = new THREE.DirectionalLight(0xf5f8ff, 3.1);
  rim.position.set(350, 400, -430);
  scene.add(key, key.target, rim);
}

function contactShadow() {
  const geometry = new THREE.CircleGeometry(1, 48);
  const colors = [];
  for (let i = 0; i < geometry.attributes.position.count; i++) {
    colors.push(1, 1, 1, i === 0 ? 0.45 : 0);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 4));
  const shadow = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      color: 0x070708,
      depthWrite: false,
    }),
  );
  shadow.name = "ContactShadow";
  shadow.scale.set(158, 9, 1);
  shadow.position.z = -85;
  return shadow;
}

export function mountCharacter(stage: HTMLElement) {
  const canvas = stage.querySelector("canvas")!;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.autoClear = false;
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const character = buildCharacter();
  const { root } = character;
  const home = !!stage.closest("[data-home-stage]");
  scene.add(root);
  if (!home) scene.add(contactShadow());
  lighting(scene);
  const camera = new THREE.OrthographicCamera(-200, 200, 350, -350, 1, 2000);
  camera.position.set(0, home ? portraitBottom + portraitHeight / 2 : 320, 900);

  const controls = stage.querySelectorAll<HTMLButtonElement>("[data-view]");
  const gallery = controls.length > 0;
  const events = new AbortController();
  const { signal } = events;
  let selected: View | "free" = "front";
  let yaw = 0;
  let frame = 0;
  const animate = home
    ? homeMotion(character, canvas, camera, invalidate, signal)
    : undefined;

  // Draw one scene into up to three viewports. Nothing runs on idle frames.
  function render(time: number) {
    frame = 0;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const angles = selected === "all" ? sheet : [yaw];
    const width = w / angles.length;
    const height = home
      ? portraitHeight
      : Math.max(gallery ? 706 : 662, (404 * h) / width);
    camera.top = height / 2;
    camera.bottom = -camera.top;
    camera.right = (height * width) / h / 2;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    animate?.(time);
    renderer.clear();
    angles.forEach((angle, i) => {
      renderer.setViewport(i * width, 0, width, h);
      root.rotation.y = angle;
      renderer.render(scene, camera);
    });
  }

  function invalidate() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function select(view: View | "free", angle = 0) {
    selected = view;
    yaw = view === "all" || view === "free" ? angle : views[view];
    stage.dataset.angle = view;
    controls.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.view === view)),
    );
    invalidate();
  }

  if (gallery) {
    select(stage.clientWidth > 760 ? "all" : "front");
    controls.forEach((button) => {
      button.addEventListener(
        "click",
        () => select(button.dataset.view as View),
        { signal },
      );
    });

    let drag:
      { id: number; x: number; angle: number; panel: number } | undefined;
    canvas.addEventListener(
      "pointerdown",
      (event) => {
        if (event.button !== 0 || !event.isPrimary) return;
        const panel = Math.min(
          2,
          Math.floor((3 * event.offsetX) / canvas.clientWidth),
        );
        drag = {
          id: event.pointerId,
          x: event.clientX,
          angle: selected === "all" ? sheet[panel] : yaw,
          panel,
        };
        canvas.setPointerCapture(event.pointerId);
      },
      { signal },
    );
    canvas.addEventListener(
      "pointermove",
      (event) => {
        if (!drag || drag.id !== event.pointerId) return;
        const shift = event.clientX - drag.x;
        if (Math.abs(shift) < 3 && selected !== "free") return;
        select(
          "free",
          drag.angle + (shift * Math.PI) / Math.min(400, canvas.clientWidth),
        );
      },
      { signal },
    );
    canvas.addEventListener(
      "pointerup",
      (event) => {
        if (drag?.id === event.pointerId && selected === "all")
          select(directions[drag.panel]);
      },
      { signal },
    );
    canvas.addEventListener(
      "lostpointercapture",
      () => {
        drag = undefined;
      },
      { signal },
    );
    canvas.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        select(
          "free",
          yaw + ((event.key === "ArrowLeft" ? -1 : 1) * Math.PI) / 12,
        );
      },
      { signal },
    );
  }

  const resize = new ResizeObserver(() => {
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    invalidate();
  });
  resize.observe(canvas);
  canvas.addEventListener("webglcontextrestored", invalidate, { signal });

  return () => {
    events.abort();
    resize.disconnect();
    cancelAnimationFrame(frame);
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    scene.traverse((part) => {
      if (part instanceof THREE.Mesh) {
        geometries.add(part.geometry);
        materials.add(part.material);
      }
      if (part instanceof THREE.DirectionalLight) part.shadow.dispose();
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    renderer.dispose();
  };
}
