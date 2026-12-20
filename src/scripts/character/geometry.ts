import * as THREE from "three";

export type Point = [x: number, y: number, z: number];
export type Section = [
  y: number,
  radiusX: number,
  radiusZ: number,
  centerX?: number,
  centerZ?: number,
  exponent?: number,
];

export function group(parent: THREE.Object3D, name: string) {
  const child = new THREE.Group();
  child.name = name;
  parent.add(child);
  return child;
}

export function mesh(
  parent: THREE.Object3D,
  name: string,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: Point = [0, 0, 0],
) {
  const part = new THREE.Mesh(geometry, material);
  part.name = name;
  part.position.set(...position);
  part.castShadow = part.receiveShadow = true;
  parent.add(part);
  return part;
}

export function tube(
  points: Point[],
  radius: number,
  segments = 16,
  sides = 8,
) {
  const path = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
  );
  return new THREE.TubeGeometry(path, segments, radius, sides);
}

// Rows run from the lower to the upper pole. Wrap the index at the seam
// so that the two sides share the same smoothed normal.
export function surface(
  around: number,
  levels: number,
  sample: (point: THREE.Vector3, angle: number, t: number) => void,
) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(3 * (levels + 1) * around);
  const indices: number[] = [];
  const p = new THREE.Vector3();
  for (let i = 0; i <= levels; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * around + j;
      sample(p, (j / around) * Math.PI * 2, i / levels);
      p.toArray(positions, a * 3);
      if (i === levels) continue;
      const b = i * around + ((j + 1) % around);
      indices.push(a, b, a + around, b, b + around, a + around);
    }
  }
  // Close flat cuts but skip the fans at the collapsed poles of a dome.
  const top = around * levels;
  const position = new THREE.BufferAttribute(positions, 3);
  const spansRing = (start: number) => {
    const opposite = start + Math.floor(around / 2);
    return (
      Math.hypot(
        position.getX(start) - position.getX(opposite),
        position.getZ(start) - position.getZ(opposite),
      ) > 0.001
    );
  };
  const bottomCut = spansRing(0);
  const topCut = spansRing(top);
  for (let i = 1; i < around - 1; i++) {
    if (bottomCut) indices.push(0, i + 1, i);
    if (topCut) indices.push(top, top + i, top + i + 1);
  }
  geometry.setIndex(indices);
  geometry.setAttribute("position", position);
  geometry.computeVertexNormals();
  return geometry;
}

// Smooth a sequence of design sections without overshooting the control
// points at extrema (in particular, the sharp, narrow ends of hair locks).
export function sampleProfile<Row extends number[]>(
  rows: Row[],
  t: number,
  section: NoInfer<Row>,
) {
  const u = t * (rows.length - 1);
  const i = Math.min(rows.length - 2, Math.floor(u));
  const s = u - i;
  const a = rows[Math.max(i - 1, 0)];
  const b = rows[i];
  const c = rows[i + 1];
  const d = rows[Math.min(i + 2, rows.length - 1)];
  if (!a || !b || !c || !d) throw new RangeError("Invalid profile segment");
  const tangent = (l: number, r: number) =>
    l * r <= 0 ? 0 : (2 * l * r) / (l + r);
  for (const [j, v] of b.entries()) {
    const before = a[j];
    const next = c[j];
    const after = d[j];
    if (before === undefined || next === undefined || after === undefined)
      throw new RangeError("Inconsistent profile dimensions");
    const delta = next - v;
    const start = i === 0 ? delta : tangent(v - before, delta);
    const end = i === rows.length - 2 ? delta : tangent(delta, after - next);
    section[j] =
      v +
      s *
        (start +
          s * (3 * delta - 2 * start - end + s * (start + end - 2 * delta)));
  }
}

function signedPower(value: number, exponent: number) {
  return Math.sign(value) * Math.abs(value) ** exponent;
}

export function loft(
  rows: Section[],
  segments = 32,
  steps = 3,
  deform?: (point: THREE.Vector3, angle: number, t: number) => void,
) {
  const sections = rows.map<Required<Section>>(
    ([y, rx, rz, x = 0, z = 0, e = 1]) => [y, rx, rz, x, z, e],
  );
  const section: Required<Section> = [0, 0, 0, 0, 0, 0];
  return surface(segments, (rows.length - 1) * steps, (p, angle, t) => {
    if (angle === 0) sampleProfile(sections, t, section);
    const [y, rx, rz, x, z, exponent] = section;
    p.set(
      x + rx * signedPower(Math.sin(angle), exponent),
      y,
      z + rz * signedPower(Math.cos(angle), exponent),
    );
    deform?.(p, angle, t);
  });
}
