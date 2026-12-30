import type { Material, Texture } from "three";
import { packed } from "../../data/lego/packed.ts";
import type { createBricks } from "./model.ts";

const {
  Box3,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Shape,
  Vector3,
} = await import("three");

// Inside measurements in stud pitches. The floor is y=0 and +z faces the clasp.
export const tray = { width: 40, depth: 25, height: 9.45 };
export const board = 0.16;

export type CartonPrint = Record<
  "cover" | "band" | "spine" | "end" | "underside" | "lining",
  Texture
>;

function cut(width: number, height: number, radius: number, notch: boolean) {
  const w = width / 2,
    h = height / 2;
  const shape = new Shape();
  shape.moveTo(-w + radius, -h);
  if (notch) {
    shape.lineTo(-2.7, -h);
    shape.bezierCurveTo(-1.7, -h, -2.1, -h + 1.16, 0, -h + 1.16);
    shape.bezierCurveTo(2.1, -h + 1.16, 1.7, -h, 2.7, -h);
  }
  shape.lineTo(w - radius, -h);
  shape.quadraticCurveTo(w, -h, w, -h + radius);
  shape.lineTo(w, h - radius);
  shape.quadraticCurveTo(w, h, w - radius, h);
  shape.lineTo(-w + radius, h);
  shape.quadraticCurveTo(-w, h, -w, h - radius);
  shape.lineTo(-w, -h + radius);
  shape.quadraticCurveTo(-w, -h, -w + radius, -h);
  shape.closePath();
  const bevel = 0.025;
  const geometry = new ExtrudeGeometry(shape, {
    bevelSegments: 2,
    bevelThickness: bevel,
    bevelSize: bevel,
    depth: board - 2 * bevel,
    curveSegments: 8,
  });
  geometry.translate(0, 0, bevel - board / 2);
  const uv = geometry.getAttribute("uv");
  const positions = geometry.getAttribute("position");
  const normals = geometry.getAttribute("normal");
  // Give each of the two printed faces its own upright UVs. The slim bevel
  // and cut edge share a third, uncoated paper material.
  const caps = geometry.groups[0];
  if (!caps) throw new Error("Missing cardboard faces");
  for (let i = 0; i < caps.count; i++) {
    const side = normals.getZ(i) > 0 ? 1 : -1;
    uv.setXY(
      i,
      0.5 + (side * positions.getX(i)) / width,
      0.5 + positions.getY(i) / height,
    );
  }
  geometry.clearGroups();
  const half = caps.count / 2;
  const first = normals.getZ(0) > 0 ? 0 : 1;
  geometry.addGroup(0, half, first);
  geometry.addGroup(half, half, 1 - first);
  geometry.addGroup(caps.count, positions.count - caps.count, 2);
  return geometry;
}

function hinge(
  parent: InstanceType<typeof Group>,
  x: number,
  y: number,
  z: number,
) {
  const joint = new Group();
  joint.position.set(x, y, z);
  parent.add(joint);
  return joint;
}

function ease(value: number, start: number, end: number) {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function pack(parts: ReturnType<typeof createBricks>) {
  if (parts.pieces.length !== packed.length)
    throw new Error("Carton inventory changed");
  for (const [i, piece] of parts.pieces.entries()) {
    const target = packed[i];
    if (!target) throw new Error("Missing packing pose");
    const [x, y, z, qx, qy, qz, qw] = target;
    piece.position.set(x, y, z).divideScalar(10000);
    piece.quaternion.set(qx, qy, qz, qw).normalize();
  }
  parts.group.position.set(0, 0, 0);
  parts.group.rotation.set(0, 0, 0);
  parts.group.scale.setScalar(1);
  parts.sync();
}

// The carton owns its paper and printing. Its contents stay with the caller,
// so all kit instances can be transferred directly to the assembly scene.
export function createCarton(art: CartonPrint) {
  const group = new Group();
  const { width: w, depth: d, height: h } = tray;
  const body = hinge(group, 0, -h / 2, 0);
  const resources = new Set<Material>();
  function paper(ink: number | Texture) {
    const material = new MeshStandardMaterial(
      typeof ink === "number"
        ? { color: ink, roughness: 0.93 }
        : {
            map: ink,
            roughness: 0.59,
            emissive: 0xffffff,
            emissiveMap: ink,
            emissiveIntensity: 0.09,
          },
    );
    resources.add(material);
    return material;
  }
  const pulp = paper(0xdbc2a2);
  const lining = paper(0xfff4de);
  const band = paper(art.band);
  const print = paper(art.end);
  const panels: InstanceType<typeof Mesh>[] = [];
  function panel(
    parent: InstanceType<typeof Group>,
    width: number,
    height: number,
    front: Material,
    back: Material = lining,
    radius = 0.08,
    notch = false,
  ) {
    const mesh = new Mesh(cut(width - 0.05, height - 0.05, radius, notch), [
      front,
      back,
      pulp,
    ]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    panels.push(mesh);
    parent.add(mesh);
    return mesh;
  }
  // Rolled folds keep the cut edges joined throughout their travel.
  function crease(
    parent: InstanceType<typeof Group>,
    length: number,
    alongDepth = false,
  ) {
    const edge = new Mesh(
      new CylinderGeometry(board * 0.53, board * 0.53, length, 10),
      pulp,
    );
    if (alongDepth) edge.rotation.x = Math.PI / 2;
    else edge.rotation.z = Math.PI / 2;
    panels.push(edge);
    parent.add(edge);
  }

  const outer = w + board * 2;
  const floor = panel(body, outer, d + board * 2, paper(art.underside));
  floor.rotation.x = Math.PI / 2;
  floor.position.y = -board / 2;
  const sides: { pivot: InstanceType<typeof Group>; s: number }[] = [];
  for (const s of [-1, 1]) {
    const wallHeight = h + board / 2;
    const wall = panel(body, outer, wallHeight, band);
    wall.position.set(0, wallHeight / 2, (s * (d + board)) / 2);
    wall.rotation.y = s > 0 ? 0 : Math.PI;
    const end = panel(body, d, wallHeight, print);
    end.rotation.y = (s * Math.PI) / 2;
    end.position.set((s * (w + board)) / 2, wallHeight / 2, 0);
    const pivot = hinge(body, (s * w) / 2, h, 0);
    crease(pivot, d - 0.5, true);
    const flap = panel(pivot, 8.8, d - 0.42, lining, lining, 0.74);
    flap.position.x = -s * 4.4;
    flap.rotation.x = -Math.PI / 2;
    sides.push({ pivot, s });
  }
  const depth = d + board * 2;
  const lid = hinge(body, 0, h + board + 0.03, -depth / 2);
  crease(lid, outer - 0.24);
  const cover = panel(
    lid,
    outer,
    depth,
    paper(art.cover),
    paper(art.lining),
    0.17,
  );
  cover.rotation.x = -Math.PI / 2;
  cover.position.z = depth / 2;
  const lip = hinge(lid, 0, 0, depth + board / 2);
  crease(lip, outer - 0.4);
  const tab = panel(lip, outer, 7.4, paper(art.spine), lining, 0.38, true);
  tab.position.y = -3.7;

  function fold(progress: number) {
    lip.rotation.x =
      -1.27 * ease(progress, 0, 0.25) + 0.76 * ease(progress, 0.35, 0.76);
    lid.rotation.x = -2.3 * ease(progress, 0.15, 0.78);
    for (const { s, pivot } of sides) {
      pivot.rotation.z =
        -s * 2.45 * ease(progress, s < 0 ? 0.65 : 0.72, s < 0 ? 0.93 : 1);
    }
  }

  const bounds = new Box3();
  const extent = new Vector3();
  function frame() {
    group.position.set(0, 0, 0);
    group.updateMatrixWorld();
    bounds.makeEmpty();
    for (const panel of panels) bounds.expandByObject(panel);
    bounds.getCenter(group.position).negate();
    return bounds.getSize(extent);
  }
  function dispose() {
    group.removeFromParent();
    for (const panel of panels) panel.geometry.dispose();
    for (const material of resources) material.dispose();
    for (const image of Object.values(art)) image.dispose();
  }
  return { group, body, fold, frame, dispose };
}
