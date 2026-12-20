import * as THREE from "three";
import { group, mesh, sampleProfile, surface } from "./geometry";
import { crownHeight } from "./hair";
import type { CharacterMaterials } from "./materials";

// Unequal lobes of albumen laid over the crown in the XZ plane.
const rim: [number, number][] = [
  [17, 104],
  [51, 91],
  [87, 80],
  [117, 49],
  [119, 24],
  [104, -3],
  [91, -26],
  [86, -63],
  [54, -116],
  [19, -111],
  [-8, -128],
  [-36, -118],
  [-56, -87],
  [-73, -63],
  [-63, -15],
  [-79, 47],
  [-68, 63],
  [-52, 100],
  [-31, 104],
  [-6, 94],
];

function eggWhite() {
  const border = new THREE.CatmullRomCurve3(
    rim.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
  );
  // Radii and heights from the underside, around the rolled lip and
  // back across the upper surface. The two poles close the solid.
  const edge: [number, number][] = [
    [0, -5],
    [0.5, -6],
    [0.82, -4],
    [0.93, 1],
    [0.982, 6],
    [1, 12],
    [0.985, 16],
    [0.94, 17],
    [0.8, 15],
    [0.52, 12],
    [0, 8],
  ];
  const section: [number, number] = [0, 0];
  const colors: number[] = [];
  const segments = 96;
  const path = border.getPoints(segments);
  const geometry = surface(segments, 20, (p, a, t) => {
    if (a === 0) sampleProfile(edge, t, section);
    const [radius, height] = section;
    const endpoint = path[Math.round((a * segments) / (Math.PI * 2))];
    if (!endpoint) throw new RangeError("Missing egg rim point");
    const x = THREE.MathUtils.lerp(20, endpoint.x, radius);
    const z = THREE.MathUtils.lerp(0, endpoint.z, radius);
    const ripple =
      (Math.sin(5 * a - 1) * 2.2 + 1.6 * Math.cos(7 * a)) * radius ** 3;
    const slope =
      THREE.MathUtils.smoothstep(z, 15, 66) *
      (1 - THREE.MathUtils.smoothstep(Math.abs(x - 26), 26, 72));
    // Ease the slope into a plump edge instead of pinching the white
    // where it turns down over the steeper sides of the hair.
    const lip = THREE.MathUtils.smoothstep(radius, 0.87, 1);
    const contact = crownHeight(x, z);
    const rolled = crownHeight(0.94 * endpoint.x, 0.94 * endpoint.z) - 3;
    p.set(
      x,
      THREE.MathUtils.lerp(contact, rolled, 0.8 * lip) +
        height +
        ripple -
        5 * slope,
      z,
    );
    const shade = THREE.MathUtils.smoothstep(t, 0.46, 0.62);
    colors.push(0.72 + 0.28 * shade, 0.63 + 0.37 * shade, 0.57 + 0.43 * shade);
  });
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

// The low front edge follows the slope of the white. A slightly flattened
// dome and a warmer band near its base give the yolk its rounded lip.
function yolk() {
  const colors: number[] = [];
  const geometry = surface(48, 24, (p, a, t) => {
    const angle = Math.PI * (t - 0.5);
    const r = Math.cos(angle);
    const x = 45 * Math.sin(a) * r;
    const z = 44 * Math.cos(a) * r;
    const y = Math.sin(angle) * (t < 0.5 ? 12 : 32) - 0.1 * x - 0.27 * z;
    p.set(x, y, z);
    const top = THREE.MathUtils.smoothstep(t, 0.53, 0.59);
    colors.push(1, 0.65 + 0.35 * top, 0.34 + 0.66 * top);
  });
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

export function buildEgg(head: THREE.Group, materials: CharacterMaterials) {
  const egg = group(head, "Egg");
  mesh(egg, "EggWhite", eggWhite(), materials.white);
  mesh(egg, "EggYolk", yolk(), materials.yolk, [26, 609, 26]);
}
