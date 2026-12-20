import * as THREE from "three";
import { group, loft, mesh, surface, type Section } from "./geometry";
import type { CharacterMaterials } from "./materials";

// The broad forehead and cheeks share a shallow, almost vertical front.
// The jaw turns back into the collar quite abruptly below the blush.
const roundness = 0.91;
const jaw: Section[] = [
  [330, 3, 4, 0, 8],
  [334, 59, 48, 0, 12, 0.88],
  [337, 80, 62, 0, 14, 0.82],
  [342, 91, 82, 0, 16, roundness],
  [351, 103, 94, 0, 17, roundness],
  [368, 114, 99, 0, 17, roundness],
  [388, 118, 101, 0, 17, roundness],
  [415, 120, 102, 0, 17, roundness],
  [452, 121, 102, 0, 17, roundness],
  [489, 117, 99, 0, 16, 0.85],
  [534, 86, 73, 0, 8, 0.95],
  [563, 1, 1],
];

// Each feature is a small convex solid following the same superelliptic
// cheek surface. Project in local space to keep the eye pivot at its centre.
function faceDepth(x: number, y: number) {
  const i = jaw.findIndex((row) => row[0] > y);
  const a = jaw[i - 1];
  const b = jaw[i];
  if (!a || !b) throw new RangeError("Feature outside the face profile");
  const t = (y - a[0]) / (b[0] - a[0]);
  const width = THREE.MathUtils.lerp(a[1], b[1], t);
  const depth = THREE.MathUtils.lerp(a[2], b[2], t);
  const power = 2 / roundness;
  return 17 + depth * (1 - (Math.abs(x) / width) ** power) ** (1 / power);
}

function feature(
  x: number,
  y: number,
  width: number,
  height: number,
  eye: boolean,
) {
  const depth = faceDepth(x, y);
  const geometry = surface(24, 20, (p, a, t) => {
    const v = Math.sin(Math.PI * (t - 0.5));
    const r = Math.sqrt(
      Math.max(
        0,
        1 - (eye ? Math.max(0, (Math.abs(v) - 0.47) / 0.53) : v) ** 2,
      ),
    );
    const dx = width * Math.sin(a) * r;
    const dy = height * v;
    const dz = (eye ? 0.9 : 1.9) * Math.cos(a) * r;
    p.set(dx, dy, faceDepth(x + dx, y + dy) - depth + dz + (eye ? 0.38 : 1.2));
  });
  return geometry;
}

function earGeometry() {
  // Shape the helix and the recess in one continuous surface, with a
  // deeper warm tone where the upper rim overhangs the inner ear.
  const colors: number[] = [];
  const geometry = surface(36, 28, (p, a, t) => {
    const lat = Math.PI * (t - 0.5);
    const x = Math.sin(a) * Math.cos(lat);
    const y = Math.sin(lat);
    const z = Math.cos(a) * Math.cos(lat);
    const hollow = Math.exp(-((x + 0.08) ** 2 * 4.6 + (y - 0.06) ** 2 * 6.4));
    const shade = Math.max(0, z) * hollow;
    const arch = y - 0.39 + 0.85 * (x - 0.04) ** 2;
    const crease =
      Math.max(0, z) * Math.exp(-(arch ** 2 * 65 + (x - 0.02) ** 2 * 4));
    p.set(34 * x + y * 6, y * 30, 25 * z - 10 * shade - 3 * crease);
    colors.push(
      1 - 0.04 * shade,
      1 - 0.22 * shade - 0.34 * crease,
      1 - 0.34 * shade - 0.45 * crease,
    );
  });
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

export function buildFace(head: THREE.Group, materials: CharacterMaterials) {
  const face = group(head, "Face");
  mesh(
    face,
    "Skin",
    loft(jaw, 80, 3, (p) => {
      p.x *= 1 - 0.18 * THREE.MathUtils.smoothstep(-p.z, -5, 65);
    }),
    materials.skin,
  );
  const eyes = group(face, "Eyes");
  const cheeks = group(face, "Cheeks");
  const ears = group(head, "Ears");
  const ear = earGeometry();
  const skin = materials.skin.clone();
  skin.vertexColors = true;
  for (const side of [-1, 1]) {
    const suffix = side > 0 ? "L" : "R";
    const x = side * 49;
    const eye = mesh(
      eyes,
      "Eye." + suffix,
      feature(x, 399, 11.5, 22.5, true),
      materials.eye,
      [x, 399, faceDepth(x, 399)],
    );
    eye.castShadow = false;
    const cx = side * 77;
    const blush = mesh(
      cheeks,
      "Cheek." + suffix,
      feature(cx, 366, 16.4, 9.8, false),
      materials.cheek,
      [cx, 366, faceDepth(cx, 366)],
    );
    blush.castShadow = false;
    const earMesh = mesh(ears, "Ear." + suffix, ear, skin, [
      126 * side,
      383,
      0,
    ]);
    earMesh.rotation.y = side * 0.64;
    earMesh.scale.x = side;
    earMesh.rotation.z = side * -0.1;
  }
  return eyes;
}
