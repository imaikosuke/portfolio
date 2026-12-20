import * as THREE from "three";
import { group, loft, mesh, tube, type Section } from "./geometry";
import type { CharacterMaterials } from "./materials";

// The knee is loose. The hem turns under and rests higher over the instep.
const legProfile: Section[] = [
  [25, 34, 42, 59, -9, 0.76],
  [27, 39, 48, 59, -9, 0.76],
  [35, 40, 50, 58, -8, 0.75],
  [40, 45, 56, 58, -7, 0.78],
  [46, 47, 58, 58, -7, 0.8],
  [54, 43, 54, 57, -6, 0.8],
  [60, 40, 51, 56, -5, 0.8],
  [74, 46, 56, 56, -4, 0.78],
  [92, 46, 58, 53, -3, 0.78],
  [114, 47, 59, 49, -3, 0.74],
  [134, 48, 59, 45, -3, 0.74],
  [145, 45, 54, 44, -3, 0.75],
];

function trouserLeg(side: number) {
  return loft(legProfile, 36, 3, (point, angle) => {
    const a = angle - 0.28;
    const { y } = point;
    const instep = Math.max(0, Math.cos(a)) ** 6;
    const ankle = Math.exp(-(((y - 49) / 23) ** 2));
    const crease = (y - 58 - 11 * Math.sin(a + side * 0.25)) / 6;
    const ripple =
      1.6 * Math.sin(3 * a + y * 0.038) +
      0.9 * Math.cos(5 * a + side * 0.35) -
      3.6 * Math.exp(-(crease ** 2));

    point.x += Math.sin(angle) * ripple;
    point.z += Math.cos(angle) * ripple;
    point.y +=
      10 * instep * (1 - THREE.MathUtils.smoothstep(y, 28, 57)) +
      ankle * (6 * Math.sin(2 * a - 0.4) + 4 * Math.cos(3 * a + side * 0.5));
  });
}

function sneaker(materials: CharacterMaterials) {
  const shoe = new THREE.Group();
  const sole = loft(
    [
      [0, 34, 59, 0, 0, 0.67],
      [1.4, 37, 63, 0, 0, 0.67],
      [4, 38, 64, 0, 0, 0.67],
      [11, 38, 64, 0, 0, 0.67],
      [13, 37, 63, 0, 0, 0.67],
    ],
    40,
    2,
    (point) => {
      const toe = THREE.MathUtils.smoothstep(point.z, 38, 64);
      point.y +=
        2.6 * toe -
        (1.5 * Math.exp(-(((point.z - 7) / 24) ** 2)) * point.y) / 13;
    },
  );
  mesh(shoe, "Outsole", sole, materials.sole);

  const upper = loft(
    [
      [9, 36, 62, 0, 0, 0.68],
      [14, 37, 63, 0, 0, 0.68],
      [19, 36.5, 61.5, 0, -0.5, 0.7],
      [23, 35.5, 59, 0, -2, 0.72],
      [26, 34, 54, 0, -5, 0.74],
      [29, 33, 49, 0, -9, 0.76],
      [33, 32, 42, 0, -14, 0.8],
      [37, 31, 37, 0, -18, 0.84],
      [41, 29, 30, 0, -20, 0.85],
    ],
    40,
    2,
  );
  mesh(shoe, "Upper", upper, materials.shoe);

  for (const [y, z] of [
    [28, 44],
    [32, 32],
  ] as const) {
    const lace = tube(
      [
        [-19, y - 3, z - 3],
        [-15, y - 0.8, z - 1.6],
        [0, y + 0.4, z],
        [15, y - 0.8, z - 1.6],
        [19, y - 3, z - 3],
      ],
      1.55,
      14,
      7,
    );
    mesh(shoe, "Lace", lace, materials.sole);
  }

  // Set the small diamond into the curved sidewall, just behind the laces.
  const inlay = loft(
    [
      [15, 0.65, 0.5, 36.5, 17],
      [20, 1.1, 8, 35.6, 18],
      [25, 0.75, 0.5, 33.1, 20],
    ],
    8,
    1,
    (point) => {
      point.x -= 0.1 * (point.z - 18);
    },
  );
  mesh(shoe, "SidePanel", inlay, materials.sole);
  const inner = loft(
    [
      [15, 0.7, 0.6, 35, 30],
      [20, 1.2, 8, 34.1, 32],
      [23, 1, 3.6, 32.55, 33.2],
      [25, 0.8, 0.6, 30.1, 34],
    ],
    8,
    1,
    (point) => {
      point.x -= 0.23 * (point.z - 32);
    },
  );
  mesh(shoe, "InnerPanel", inner, materials.sole).scale.x = -1;
  return shoe;
}

export function buildLowerBody(
  parent: THREE.Group,
  materials: CharacterMaterials,
) {
  const pants = group(parent, "Pants");
  const shoes = group(parent, "Shoes");
  const seat = loft(
    [
      [104, 17, 32, 0, -3, 0.75],
      [108, 57, 55, 0, -3, 0.75],
      [118, 86, 61, 0, -3, 0.72],
      [132, 93, 62, 0, -3, 0.72],
      [144, 87, 55, 0, -3, 0.72],
    ],
    40,
    2,
  );
  mesh(pants, "Seat", seat, materials.pants);

  const left = sneaker(materials);
  const right = left.clone();
  for (const side of [-1, 1]) {
    const name = side > 0 ? "Left" : "Right";
    const leg = mesh(pants, name + "Leg", trouserLeg(side), materials.pants);
    leg.scale.x = side;
    const shoe = side > 0 ? left : right;
    shoe.name = name + "Shoe";
    shoe.position.x = side * 61;
    shoe.scale.x = side;
    shoe.rotation.y = side * 0.37;
    shoes.add(shoe);
  }
}
