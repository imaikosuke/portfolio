import * as THREE from "three";
import { group, loft, mesh, tube, type Section } from "./geometry";
import type { CharacterMaterials } from "./materials";

const { smoothstep } = THREE.MathUtils;
const falloff = (distance: number, width: number) =>
  Math.exp(-((distance / width) ** 2));

// Sculpt the folds into the same surface as the garment. The grayscale
// vertex colors soften contact shadows deep in the folds, even in fill light.
function fabric(
  sections: Section[],
  segments: number,
  steps: number,
  sculpt: (point: THREE.Vector3, angle: number) => number,
) {
  const colors: number[] = [];
  const geometry = loft(sections, segments, steps, (point, angle) => {
    const value = sculpt(point, angle);
    colors.push(value, value, value);
  });
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

function bodice() {
  return fabric(
    [
      [138, 97, 73, 0, 0, 0.69],
      [141, 105, 78, 0, 0, 0.69],
      [146, 108, 81, 0, 0, 0.7],
      [154, 106, 82, 0, 0, 0.72],
      [169, 101, 81, 0, -1, 0.75],
      [186, 95, 79, 0, -2, 0.77],
      [204, 91, 77, 0, -3, 0.78],
      [226, 92, 74, 0, -4, 0.78],
      [249, 94, 70, 0, -5, 0.79],
      [267, 97, 67, 0, -6, 0.83],
      [278, 97, 65, 0, -6, 0.86],
      [290, 88, 60, 0, -6, 0.88],
      [300, 54, 45, 0, -6, 0.9],
    ],
    64,
    3,
    (point, angle) => {
      const { x, y, z } = point;
      const u = Math.abs(x);
      const front = smoothstep(z, 0, 40);
      const side = smoothstep(u, 20, 92);
      // Pull toward the inset pocket, with a little excess above the hem.
      const pocket = u - (78 + (202 - y) * 0.47);
      const tuck = falloff(pocket, 6) * falloff(y - 178, 38) * front;
      const diagonal = falloff(y - 154 - 0.54 * u, 8) * side;
      const shoulder =
        falloff(u - 74 - (y - 220) * 0.28, 7) * falloff(y - 247, 31);
      const chest =
        falloff(y - 207 - 0.96 * u, 11) * falloff(u - 52, 28) * front;
      const pocketFold =
        falloff(y - 183 + 0.38 * (u - 42), 8) * falloff(u - 59, 30) * front;
      const gather = falloff(y - 147 - 3 * Math.sin(x / 16), 5);
      const backFold =
        falloff(y - 158 - 0.27 * x, 6) * falloff(x + 6, 42) * (1 - front);
      const shape =
        -3.6 * chest -
        4.4 * pocketFold -
        4.2 * tuck -
        2.5 * diagonal -
        2.6 * backFold -
        1.9 * gather * side -
        3 * shoulder;
      point.x += Math.sin(angle) * shape;
      point.z += Math.cos(angle) * shape;
      const underArm = smoothstep(u, 65, 92) * falloff(y - 222, 52);
      const underHood = smoothstep(
        y,
        272 - 26 * (1 - front),
        292 - 24 * (1 - front),
      );
      return Math.max(
        0.21,
        1 -
          0.21 * chest -
          0.16 * pocketFold -
          0.65 * tuck -
          0.19 * diagonal -
          0.34 * backFold -
          0.17 * shoulder -
          0.34 * underArm -
          0.46 * underHood -
          0.17 * gather,
      );
    },
  );
}

function hood() {
  return fabric(
    [
      [279, 74, 64, 0, -16, 0.74],
      [281, 90, 77, 0, -17, 0.72],
      [285, 98, 87, 0, -19, 0.72],
      [290, 105, 92, 0, -19, 0.72],
      [297, 108, 94, 0, -19, 0.74],
      [306, 106, 92, 0, -18, 0.75],
      [313, 108, 95, 0, -19, 0.76],
      [323, 110, 97, 0, -20, 0.77],
      [330, 108, 96, 0, -20, 0.77],
      [334, 101, 94, 0, -19, 0.76],
      [337, 83, 90, 0, -17, 0.72],
      [338, 61, 70, 0, -17, 0.72],
    ],
    80,
    4,
    (point, angle) => {
      const { x, y, z } = point;
      const u = Math.abs(x);
      const back = smoothstep(-z, 4, 75);
      const front = smoothstep(z, 5, 60);
      const lower = 1 - smoothstep(y, 274, 328);
      const outer = smoothstep(u, 66, 110);
      // Drop the hood into a soft point down the back. The outer edge
      // gathers up onto each shoulder, then rolls over into the collar.
      point.y += lower * (11 * (u / 100) ** 2 - 31 * back * falloff(u, 68));
      point.y += front * lower * 9 * (u / 100 - 0.5) * smoothstep(u, 9, 30);
      point.y -= 4 * outer * (1 - lower) + 4 * front * falloff(x, 8);
      const valley = y - 273 - 23 * Math.sin(Math.min(1, u / 86) * 1.68);
      const collar =
        falloff(y - 298 - 0.46 * (u - 45), 6) * front * falloff(u - 45, 28);
      const throat = falloff(valley, 5.8) * front * falloff(u - 54, 50);
      const pinch =
        falloff(y - 302 + 0.24 * (u - 90), 6.2) * smoothstep(u, 56, 99);
      const lip = falloff(y - 285, 2.6) * back;
      const roll = falloff(y - 329, 2.8) * back;
      const drape =
        -4.5 * collar - 6.8 * throat - 4.2 * pinch - 2.7 * lip - 1.4 * roll;
      point.z += Math.cos(angle) * drape;
      point.x += Math.sin(angle) * drape;
      const ends = falloff(u - 58, 8) * falloff(y - 289, 11) * front;
      return Math.max(
        0.18,
        1 -
          0.35 * collar -
          0.68 * throat -
          0.38 * pinch -
          0.64 * lip -
          0.16 * roll -
          0.29 * ends -
          0.27 * lower * back,
      );
    },
  );
}

function sleeve() {
  return fabric(
    [
      [151, 6, 9, 96, 30],
      [155, 13, 19, 103, 21],
      [163, 20, 35, 107, 10],
      [175, 27, 47, 108, -2],
      [189, 32, 56, 109, -7],
      [203, 34, 55, 109, -11],
      [216, 32, 50, 109, -16],
      [228, 30, 46, 107, -19],
      [244, 28, 43, 101, -20],
      [259, 25, 39, 95, -21],
      [271, 22, 32, 89, -20],
      [281, 16, 23, 81, -19],
      [287, 7, 12, 73, -17],
    ],
    40,
    3,
    (point, angle) => {
      const { x, y, z } = point;
      const outside = Math.sin(angle);
      const front = Math.cos(angle);
      const bend = y - 211 - 0.45 * (x - 82) + 0.1 * (z - 27);
      const elbow =
        falloff(bend, 5.4) * falloff(x - 97, 24) * smoothstep(z, -30, 25);
      const inner =
        falloff(x - 97, 15) *
        falloff(y - 216 + (x - 83) * 0.48, 5) *
        smoothstep(-z, 14, 57);
      const gathers = y - 187 + 0.35 * (x - 99) - 0.12 * z;
      const cuff = falloff(gathers, 7) * smoothstep(z, -48, 28);
      const seam =
        falloff(y - 253 - 0.88 * z, 5.5) *
        falloff(y - 264, 28) *
        Math.max(0, outside);
      const dent = -7.5 * elbow - 5 * inner - 4.6 * cuff - 2.7 * seam;
      point.x += outside * dent;
      point.z += front * dent;
      const contact = smoothstep(-outside, 0.1, 0.92);
      return Math.max(
        0.19,
        1 -
          0.67 * elbow -
          0.37 * inner -
          0.31 * cuff -
          0.19 * seam -
          0.43 * contact -
          0.17 * (1 - smoothstep(y, 157, 187)),
      );
    },
  );
}

function addZipper(parent: THREE.Group, m: CharacterMaterials) {
  const zipper = group(parent, "Zipper");
  // Follow the run of the zip over the ribbed hem, belly and high collar.
  const line: [number, number][] = [
    [128, 76],
    [139, 77],
    [146, 81],
    [154, 82],
    [169, 80],
    [186, 77],
    [204, 74],
    [226, 70],
    [249, 65],
    [267, 61],
    [275, 60],
    [281, 68],
    [286, 73],
    [293, 75],
    [302, 74],
    [309, 76],
    [319, 77],
    [326, 76],
    [332, 75],
  ];
  function tape(width: number, depth: number, offset: number) {
    return loft(
      line.map(([y, z]) => [y, width, depth, 0, z + offset, 0.4]),
      12,
      2,
    );
  }
  mesh(zipper, "Binding", tape(7.2, 2.3, 0), m.seam);
  mesh(zipper, "Zip", tape(4.4, 1.6, 2.1), m.cord);
  const stop = loft(
    [
      [0, 4, 2],
      [1, 4.8, 2.4],
      [5, 4.8, 2.4],
      [6, 4, 2],
    ],
    12,
    1,
  );
  mesh(zipper, "BottomStop", stop, m.hardware, [0, 128, 79]);
  mesh(
    zipper,
    "Slider",
    loft(
      [
        [310, 4, 3],
        [312, 6, 4],
        [322, 6, 4],
        [325, 4, 3],
      ],
      16,
      2,
    ),
    m.hardware,
    [0, 0, 81],
  );

  const tab = new THREE.Shape();
  tab.moveTo(-3, 0);
  tab.quadraticCurveTo(-5, 0, -5, 2);
  tab.lineTo(-4, 24);
  tab.bezierCurveTo(-4, 30, 4, 30, 4, 24);
  tab.lineTo(5, 2);
  tab.quadraticCurveTo(5, 0, 3, 0);
  tab.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-2.4, 16);
  hole.bezierCurveTo(-2.4, 13, 2.4, 13, 2.4, 16);
  hole.lineTo(2.4, 24);
  hole.bezierCurveTo(2.4, 27, -2.4, 27, -2.4, 24);
  hole.closePath();
  tab.holes.push(hole);
  const pull = new THREE.ExtrudeGeometry(tab, {
    depth: 2,
    bevelThickness: 0.7,
    bevelSize: 0.5,
    bevelSegments: 2,
    curveSegments: 4,
  });
  mesh(zipper, "Pull", pull, m.hardware, [0, 289, 85]).rotation.x = -0.03;
  mesh(
    zipper,
    "Hinge",
    tube(
      [
        [0, 322, 83],
        [0, 317, 87],
        [0, 311, 86],
        [0, 309, 81],
      ],
      1.85,
      8,
    ),
    m.cord,
  );
}

function addDrawstrings(parent: THREE.Group, m: CharacterMaterials) {
  const strings = group(parent, "Drawstrings");
  const eyelet = new THREE.TorusGeometry(3.55, 1.15, 6, 16);
  const cord = tube(
    [
      [57, 310, 68],
      [57, 308, 73],
      [57.4, 301, 75],
      [58.6, 290, 75],
    ],
    2,
    10,
  );
  const toggle = loft(
    [
      [278, 3.8, 3.2],
      [279, 5.4, 4.2],
      [281, 5.5, 4.4],
      [289, 4.2, 3.4],
      [291, 3.3, 2.9],
      [292, 1.8, 1.8],
    ],
    16,
    2,
  );
  for (const side of [-1, 1]) {
    const half = group(strings, side < 0 ? "LeftCord" : "RightCord");
    half.scale.x = side;
    mesh(half, "Eyelet", eyelet, m.seam, [57, 310, 68]).rotation.y = 0.28;
    mesh(half, "Cord", cord, m.cord);
    mesh(half, "Toggle", toggle, m.hardware, [58.6, 0, 75]);
  }
}

export function buildHoodie(materials: CharacterMaterials) {
  const jacket = new THREE.Group();
  jacket.name = "Hoodie";
  const cloth = materials.jacket.clone();
  cloth.vertexColors = true;
  mesh(jacket, "Jacket", bodice(), cloth);
  mesh(
    jacket,
    "Hem",
    loft(
      [
        [128, 99, 73, 0, 0, 0.7],
        [130, 103, 76, 0, 0, 0.7],
        [139, 104, 77, 0, 0, 0.7],
        [143, 102, 76, 0, 0, 0.7],
      ],
      48,
      2,
    ),
    materials.trim,
  );
  mesh(group(jacket, "Hood"), "HighCollar", hood(), cloth);
  const sleeves = group(jacket, "Sleeves");
  const arms = sleeve();
  const welt = tube(
    [
      [73, 208, 44],
      [75, 204, 46],
      [80, 192, 41],
      [87, 179, 39],
      [94, 164, 38],
      [100, 153, 34],
      [103, 147, 27],
      [103, 145, 22],
    ],
    3.7,
    15,
  );
  for (const side of [-1, 1]) {
    const name = side < 0 ? "Left" : "Right";
    mesh(sleeves, name + "Sleeve", arms, cloth).scale.x = side;
    mesh(jacket, name + "PocketWelt", welt, materials.trim).scale.x = side;
  }
  addZipper(jacket, materials);
  addDrawstrings(jacket, materials);
  return jacket;
}
