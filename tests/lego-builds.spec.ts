import { expect, test } from "@playwright/test";
import {
  Box3,
  BufferGeometry,
  InstancedMesh,
  Matrix3,
  Matrix4,
  Vector3,
} from "three";
import type { Object3D } from "three";
import { OBB } from "three/addons/math/OBB.js";
import { heightOf, studPositions, type Brick } from "../src/data/lego";
import { kit, type Build } from "../src/data/lego/kit";
import { inventory, placeBuild } from "../src/scripts/lego/build";
import { board, pack, tray } from "../src/scripts/lego/carton";
import { createBricks } from "../src/scripts/lego/model";

function inspect(brick: Brick, piece: Object3D) {
  const { width, length, kind } = brick;
  const height = heightOf(brick);
  const half = new Vector3(length, height, width).multiplyScalar(0.5);
  const box = new OBB(
    new Vector3(0, height / 2, 0).applyMatrix4(piece.matrix),
    half.subScalar(0.0001),
    new Matrix3().setFromMatrix4(piece.matrix),
  );
  // Snap contact points in the rendered part's frame. Include the axis to
  // distinguish the forward-facing sockets from ordinary vertical stacks.
  function contact(x: number, y: number, z: number, side = false) {
    const position = new Vector3(x, y, z).applyMatrix4(piece.matrix);
    const normal = side ? new Vector3(0, 0, 1) : new Vector3(0, 1, 0);
    normal.applyQuaternion(piece.quaternion);
    return [...position, ...normal].map((v) => Math.round(v * 1e5)).join(",");
  }
  const studs = studPositions(brick).map(({ x, z }) => contact(x, height, z));
  if (kind === "mount") studs.push(contact(0, height / 2, 0.5, true));
  const sockets =
    kind === "bezel" || kind === "light"
      ? [contact(0, 0, 0)]
      : studPositions({ ...brick, kind: "brick" }).map(({ x, z }) =>
          contact(x, 0, z),
        );
  // A stud can also seat inside the tube at the centre of a 2×2 plate.
  if (width === 2 && length === 2 && kind === "plate")
    sockets.push(contact(0, 0, 0));
  return { box, studs, sockets };
}

function checkConnections(
  model: ReturnType<typeof createBricks>,
  build: Build,
) {
  placeBuild(model, build);
  const parts = kit.map(({ id, brick }, i) => {
    const piece = model.pieces[i];
    if (!piece) throw new Error("Missing " + id);
    return { id, ...inspect(brick, piece), neighbors: new Set<string>() };
  });
  const owners = new Map<string, (typeof parts)[number]>();
  for (const part of parts)
    for (const stud of part.studs) owners.set(stud, part);
  const overlaps: string[] = [];
  for (const [index, part] of parts.entries()) {
    for (const other of parts.slice(0, index)) {
      if (part.box.intersectsOBB(other.box))
        overlaps.push(part.id + " / " + other.id);
    }
    for (const key of part.sockets) {
      const other = owners.get(key);
      if (!other) continue;
      part.neighbors.add(other.id);
      other.neighbors.add(part.id);
    }
  }
  expect(overlaps).toEqual([]);
  const first = parts[0];
  if (!first) throw new Error("Empty kit");
  const connections = new Map(
    parts.map(({ id, neighbors }) => [id, neighbors]),
  );
  const seen = new Set([first.id]);
  for (const id of seen)
    for (const next of connections.get(id) ?? []) seen.add(next);
  expect(parts.filter((p) => !seen.has(p.id)).map((p) => p.id)).toEqual([]);
}

test("both builds connect all 400 identical parts without intersecting their bodies", () => {
  expect(kit).toHaveLength(400);
  expect(new Set(kit.map((part) => part.id)).size).toBe(400);
  const model = createBricks(inventory, "set");
  try {
    checkConnections(model, "plane");
    checkConnections(model, "robot");
  } finally {
    model.dispose();
  }
});

test("all packed parts including their studs clear the walls, flaps and each other", () => {
  const model = createBricks(inventory, "set");
  const inside = new Box3(
    new Vector3(-tray.width / 2, 0, -tray.depth / 2),
    new Vector3(tray.width / 2, tray.height - board / 2, tray.depth / 2),
  );
  const boxes: OBB[] = [];
  const matrix = new Matrix4();
  try {
    pack(model);
    for (const mesh of model.group.children) {
      if (!(mesh instanceof InstancedMesh))
        throw new Error("Expected brick batch");
      const geometry: unknown = mesh.geometry;
      if (!(geometry instanceof BufferGeometry))
        throw new Error("Expected brick geometry");
      geometry.computeBoundingBox();
      const local = geometry.boundingBox;
      if (!local) throw new Error("Missing geometry bounds");
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        expect(inside.containsBox(local.clone().applyMatrix4(matrix))).toBe(
          true,
        );
        const box = new OBB(
          local.getCenter(new Vector3()).applyMatrix4(matrix),
          local.getSize(new Vector3()).multiplyScalar(0.5),
          new Matrix3().setFromMatrix4(matrix),
        );
        expect(boxes.some((other) => other.intersectsOBB(box))).toBe(false);
        boxes.push(box);
      }
    }
    expect(boxes).toHaveLength(400);
  } finally {
    model.dispose();
  }
});
