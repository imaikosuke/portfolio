import { expect, test } from "@playwright/test";
import {
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Vector3,
} from "three";
import {
  heightOf,
  plateHeight,
  studHeight,
  studPositions,
  studRadius,
  type Brick,
} from "../src/data/lego";
import { brickGeometry } from "../src/scripts/lego/brick";
import { createBricks } from "../src/scripts/lego/model";
import { samples } from "../src/scripts/lego/samples";

function probe(mesh: Mesh, x: number, z: number, fromBelow: boolean) {
  const direction = fromBelow ? 1 : -1;
  const ray = new Raycaster(
    new Vector3(x, -2 * direction, z),
    new Vector3(0, direction, 0),
  );
  const hit = ray.intersectObject(mesh)[0];
  if (!hit) throw new Error("Open surface");
  return hit.point.y;
}

test("both detail levels preserve the grid, stud pattern and underside clearance", () => {
  const levels: ("close" | "set")[] = ["close", "set"];
  for (const detail of levels) {
    for (const shape of samples) {
      const geometry = brickGeometry(shape, detail);
      const mesh = new Mesh(geometry, new MeshBasicMaterial());
      geometry.computeBoundingBox();
      const box = geometry.boundingBox;
      if (!box) throw new Error("Missing part bounds");
      const size = box.getSize(new Vector3());
      const height = heightOf(shape);
      const studs = studPositions(shape);
      expect(size.x).toBeCloseTo(shape.length - 0.02);
      expect(size.z).toBeCloseTo(shape.width - 0.02);
      expect(box.min.y).toBeCloseTo(0);
      expect(size.y).toBeCloseTo(height + (studs.length ? studHeight : 0));
      for (const { x, z } of studPositions({ ...shape, kind: "brick" })) {
        const top = probe(mesh, x, z, false);
        if (studs.some((stud) => stud.x === x && stud.z === z))
          expect(top).toBeCloseTo(height + studHeight);
        else expect(top).toBeLessThanOrEqual(height + 0.001);
        // Probe the full footprint of a stud inserted from below, including
        // under the low end of a slope and alongside the support tubes.
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4;
          const clearance = probe(
            mesh,
            x + studRadius * Math.sin(angle),
            z + studRadius * Math.cos(angle),
            true,
          );
          expect(clearance).toBeGreaterThan(studHeight);
        }
      }
      mesh.material.dispose();
      geometry.dispose();
    }
  }
});

test("plates stack in thirds and hollow tubes differ from single-row posts", () => {
  const wide = { width: 2, length: 4 };
  expect(3 * plateHeight).toBeCloseTo(heightOf({ kind: "brick", ...wide }));
  expect(studPositions({ kind: "brick", ...wide })).toHaveLength(8);
  expect(studPositions({ kind: "slope", ...wide })).toEqual([
    { x: -1.5, z: -0.5 },
    { x: -1.5, z: 0.5 },
  ]);
  expect(studPositions({ kind: "tile", ...wide })).toHaveLength(0);
  for (const width of [1, 2]) {
    const mesh = new Mesh(
      brickGeometry({ kind: "brick", width, length: 4 }, "close"),
      new MeshBasicMaterial(),
    );
    for (const x of [-1, 0, 1]) {
      if (width === 2) {
        expect(probe(mesh, x, 0, true)).toBeGreaterThan(1);
        expect(probe(mesh, x, 0.35, true)).toBeLessThan(0.02);
      } else expect(probe(mesh, x, 0, true)).toBeLessThan(0.02);
    }
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
  expect(() =>
    brickGeometry({ kind: "slope", width: 1, length: 1 }, "set"),
  ).toThrow(RangeError);
  expect(() =>
    brickGeometry({ kind: "brick", width: 0, length: 2 }, "set"),
  ).toThrow(RangeError);
});

test("400 parts move independently and share geometry across colours and finishes", () => {
  const parts: Brick[] = Array.from({ length: 400 }, (_, i) => ({
    kind: "brick",
    width: 2,
    length: 4,
    color: i % 10 === 0 ? "clear" : i % 2 ? "red" : "blue",
  }));
  const model = createBricks(parts, "set");
  expect(new Set(model.pieces).size).toBe(400);
  expect(model.group.children).toHaveLength(2);
  const [clear, solid] = model.group.children;
  if (!(clear instanceof InstancedMesh) || !(solid instanceof InstancedMesh))
    throw new Error("Expected two instanced batches");
  expect(clear.geometry).toBe(solid.geometry);
  expect(clear.material).not.toBe(solid.material);
  expect(clear.count).toBe(40);
  expect(solid.count).toBe(360);
  const last = model.pieces.at(-1);
  if (!last) throw new Error("Missing brick");
  last.position.set(1, 2, 3);
  last.rotation.y = Math.PI / 2;
  model.sync();
  const matrix = new Matrix4();
  solid.getMatrixAt(359, matrix);
  expect(matrix.elements).toEqual(last.matrix.elements.map(Math.fround));
  solid.getMatrixAt(358, matrix);
  expect(matrix.equals(new Matrix4())).toBe(true);
  clear.getMatrixAt(39, matrix);
  expect(matrix.equals(new Matrix4())).toBe(true);
  model.dispose();
});
