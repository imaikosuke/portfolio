import * as THREE from "three";
import { group, mesh, sampleProfile, surface } from "./geometry";
import type { CharacterMaterials } from "./materials";

const radians = Math.PI / 180;
const crown = 610;

// Shared envelope for the scalp, swept locks and the underside of the egg.
// The crown is a little flatter than a sphere. The nape curves in faster.
function hairRadius(y: number) {
  const power = y > 466 ? 2.22 : 2;
  return Math.max(0, 1 - Math.abs((y - 466) / 144) ** power) ** (1 / power);
}

export function crownHeight(x: number, z: number) {
  const r = Math.hypot(x / 169, (z + 18) / 163);
  return 466 + 144 * Math.max(0, 1 - r ** 2.22) ** (1 / 2.22);
}

function scalp() {
  const colors: number[] = [];
  const geometry = surface(84, 34, (p, a, t) => {
    const back = THREE.MathUtils.smoothstep(-Math.cos(a), -0.56, 0.42);
    const edge = 460 - 139 * back;
    const v = Math.sin((t * Math.PI) / 2);
    const y = THREE.MathUtils.lerp(edge, crown, v);
    const roll =
      (1 - THREE.MathUtils.smoothstep(t, 0, 0.125)) * (29 - 24 * back);
    const r =
      hairRadius(y) +
      0.14 * back * (1 - THREE.MathUtils.smoothstep(y, 328, 395));
    const tone = 0.73 + 0.21 * THREE.MathUtils.smoothstep(y, 477, 580);
    colors.push(tone, tone, tone);
    p.set(
      (169 * r - roll) * Math.sin(a),
      y,
      (163 * r - roll) * Math.cos(a) - 18,
    );
  });
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

// At each height the two angles mark the left/right outline of a tuft,
// measured on the head, rather than in the camera plane. Its cross section
// curls around the skull, from a dark recessed underside to a soft ridge.
type Lock = [y: number, start: number, end: number, lift: number][];
function lock(rows: Lock) {
  const colors: number[] = [];
  const section: Lock[number] = [0, 0, 0, 0];
  const g = surface(20, (rows.length - 1) * 3, (p, a, t) => {
    if (a === 0) sampleProfile(rows, t, section);
    const [y, from, to, lift] = section;
    const u = (1 + Math.sin(a)) / 2;
    const theta = THREE.MathUtils.lerp(from, to, u) * radians;
    const r = hairRadius(y);
    const outer = Math.cos(a);
    const thickness = Math.min(1, (to - from) / 12);
    const pad = 13 * thickness;
    const offset = lift - pad + outer * pad;
    p.set(
      (169 * r + offset) * Math.sin(theta),
      y,
      (163 * r + offset) * Math.cos(theta) - 18,
    );
    const tone =
      (0.73 + 0.29 * THREE.MathUtils.smoothstep(t, 0, 0.22)) *
      (0.48 + 0.52 * THREE.MathUtils.smoothstep(outer, 0.25, 0.84));
    const value = THREE.MathUtils.lerp(
      tone,
      0.94,
      THREE.MathUtils.smoothstep(y, 515, 584),
    );
    colors.push(value, value, value);
  });
  // Ease the strand normals into the shared crown to avoid a hard seam
  // where the curved solids tuck under the egg.
  const normal = g.getAttribute("normal");
  const position = g.getAttribute("position");
  const n = new THREE.Vector3();
  const radial = new THREE.Vector3();
  for (let i = 0; i < normal.count; i++) {
    const y = position.getY(i);
    if (y < 510) continue;
    radial
      .set(
        position.getX(i) / 169 ** 2,
        (y - 466) / 144 ** 2,
        (position.getZ(i) + 18) / 163 ** 2,
      )
      .normalize();
    n.fromBufferAttribute(normal, i)
      .lerp(radial, THREE.MathUtils.smoothstep(y, 510, 581))
      .normalize();
    normal.setXYZ(i, n.x, n.y, n.z);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return g;
}

const bangs: Lock[] = [
  // Short lock over the right temple and three longer, left-swept points.
  [
    [435, -46, -45, -6],
    [440, -46, -34, -3],
    [463, -46, -18, 1],
    [510, -47, -10, 6],
    [554, -42, 1, 6],
    [593, -21, 17, 0],
    [606, 1, 6, -3],
  ],
  [
    [436, -34, -33.6, -4],
    [437, -33, -26, 0],
    [442, -31, -19, 2],
    [451, -28, -13, 4],
    [474, -23, -3, 7],
    [510, -21, 7, 10],
    [555, -21, 23, 8],
    [590, -14, 29, 4],
    [606, 3, 9, -2],
  ],
  [
    [436, -18.8, -18.4, -3],
    [435.6, -18, -11, 0],
    [440, -16, -1, 4],
    [452, -12, 9, 7],
    [473, -7, 18, 10],
    [505, -2, 21, 11],
    [552, -2, 31, 8],
    [587, 1, 43, 5],
    [605, 17, 21, 0],
  ],
  [
    [434.5, 4, 4.3, -3],
    [433.8, 4.7, 12, 1],
    [438, 5.8, 21, 5],
    [449, 9, 29, 8],
    [465, 15, 38, 10],
    [494, 19, 44, 11],
    [530, 16, 48, 9],
    [569, 13, 53, 6],
    [595, 10, 53, 3],
    [608, 22, 26, -1],
  ],
];

const temples: Lock[] = [
  [
    [395, 62, 62.6, -21],
    [408, 54, 64, -15],
    [428, 46, 67, -7],
    [464, 35, 70, 6],
    [508, 38, 72, 8],
    [553, 39, 73, 5],
    [590, 38, 68, 1],
    [606, 43, 49, -2],
  ],
  [
    [425, 69, 69.4, -3],
    [441, 65, 78, 2],
    [460, 62, 88, 8],
    [504, 56, 87, 7],
    [551, 51, 88, 5],
    [581, 44, 79, 2],
    [603, 33, 38, -2],
  ],
  [
    [417, 93, 93.6, -1],
    [436, 88, 104, 5],
    [459, 78, 113, 8],
    [500, 77, 110, 7],
    [541, 71, 108, 5],
    [582, 58, 102, 2],
    [605, 52, 56, -2],
  ],
];

const nape: Lock[] = [
  [
    [388, 112, 112.5, 5],
    [404, 106, 124, 8],
    [432, 103, 134, 10],
    [481, 100, 141, 8],
    [534, 95, 139, 5],
    [579, 82, 132, 3],
    [604, 83, 89, -2],
  ],
  [
    [395, 134, 134.6, 2],
    [404, 131, 143, 6],
    [432, 126, 156, 10],
    [475, 125, 165, 9],
    [532, 118, 161, 7],
    [579, 117, 164, 4],
    [605, 126, 131, -2],
  ],
  [
    [373, 170, 170.5, 7],
    [389, 160, 172, 10],
    [424, 147, 182, 11],
    [471, 149, 193, 8],
    [527, 147, 194, 7],
    [573, 139, 187, 5],
    [602, 143, 166, 2],
    [609, 150, 151, 0],
  ],
];

export function buildHair(head: THREE.Group, materials: CharacterMaterials) {
  const hair = group(head, "Hair");
  const front = group(hair, "HairFront");
  const back = group(hair, "HairBack");
  const { hair: hairMaterial } = materials;
  mesh(back, "Crown", scalp(), hairMaterial);
  bangs.forEach((profile, i) =>
    mesh(front, "Fringe." + String(i), lock(profile), hairMaterial),
  );
  for (const side of [-1, 1]) {
    const suffix = side === 1 ? "L" : "R";
    [...temples, ...nape].forEach((rows, i) => {
      const isFront = i < temples.length;
      const profile: Lock =
        side === 1
          ? rows
          : rows.map(([y, l, r, lift], j) => {
              // A slight stagger keeps the tips and the parting off a mirror axis.
              const drift = j / (rows.length - 1);
              return [
                y + (1 - drift) * (i % 2 ? 6 : -4),
                -r - drift * 9,
                -l - drift * 9,
                lift,
              ];
            });
      mesh(
        isFront ? front : back,
        (isFront ? "Temple." : "Nape.") + suffix + String(i),
        lock(profile),
        hairMaterial,
      );
    });
  }
}
