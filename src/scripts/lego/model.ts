import type { BufferGeometry } from "three";
import { colors, type Brick } from "../../data/lego.ts";
import { brickGeometry } from "./brick.ts";

const {
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  MeshPhysicalMaterial,
  Object3D,
} = await import("three");

function plastic(clear: boolean) {
  return new MeshPhysicalMaterial({
    vertexColors: true,
    roughness: clear ? 0.16 : 0.29,
    clearcoat: clear ? 0.9 : 0.48,
    clearcoatRoughness: 0.23,
    ...(clear && {
      transparent: true,
      opacity: 0.47,
      depthWrite: false,
      side: DoubleSide,
    }),
  });
}

// Keep the input order as a stable identity across builds. Only the GPU
// batches depend on shape and transparency, never the animation order.
export function createBricks(
  bricks: readonly Brick[],
  detail: "close" | "set",
) {
  const group = new Group();
  const geometries = new Map<string, BufferGeometry>();
  const materials = new Map<boolean, ReturnType<typeof plastic>>();
  const entries = bricks.map((brick) => ({
    shape: [brick.kind, brick.width, brick.length].join("-"),
    clear: brick.color === "clear",
    brick,
    piece: new Object3D(),
  }));
  const batches = Map.groupBy(entries, ({ shape, clear }) =>
    clear ? shape + "-clear" : shape,
  );
  const meshes = Array.from(batches.values(), (batch) => {
    const first = batch[0];
    if (!first) throw new Error("Empty brick batch");
    const { shape, clear, brick } = first;
    const geometry = geometries.get(shape) ?? brickGeometry(brick, detail);
    geometries.set(shape, geometry);
    const material = materials.get(clear) ?? plastic(clear);
    materials.set(clear, material);
    const mesh = new InstancedMesh(geometry, material, batch.length);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    // The instances move outside their initial bounds during assembly.
    mesh.frustumCulled = false;
    mesh.castShadow = !clear;
    mesh.receiveShadow = true;
    for (const [index, entry] of batch.entries()) {
      mesh.setColorAt(index, new Color(colors[entry.brick.color]));
    }
    group.add(mesh);
    return { mesh, batch };
  });

  function sync() {
    for (const { mesh, batch } of meshes) {
      for (const [index, { piece }] of batch.entries()) {
        piece.updateMatrix();
        mesh.setMatrixAt(index, piece.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  function dispose() {
    group.removeFromParent();
    for (const { mesh } of meshes) mesh.dispose();
    for (const geometry of geometries.values()) geometry.dispose();
    for (const material of materials.values()) material.dispose();
  }

  sync();
  return { group, pieces: entries.map(({ piece }) => piece), sync, dispose };
}
