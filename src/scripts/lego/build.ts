import { kit, type Build } from "../../data/lego/kit.ts";
import { heightOf, studHeight, studPositions } from "../../data/lego.ts";
import type { createBricks } from "./model.ts";

const { Box3, Vector3 } = await import("three");

export const inventory = kit.map(({ brick }) => brick);

export function placeBuild(
  parts: ReturnType<typeof createBricks>,
  build: Build,
) {
  const bounds = new Box3();
  const corners = kit.map((part, i) => {
    const piece = parts.pieces[i];
    if (!piece) throw new Error("Missing " + part.id);
    const pose = part[build];
    piece.rotation.set(pose.front ? Math.PI / 2 : 0, pose.yaw, 0);
    piece.position.set(pose.x, pose.y, pose.z);
    piece.updateMatrix();
    const { width, length } = part.brick;
    const height =
      heightOf(part.brick) +
      (studPositions(part.brick).length ? studHeight : 0);
    const box = new Box3(
      new Vector3(-length / 2, 0, -width / 2),
      new Vector3(length / 2, height, width / 2),
    ).applyMatrix4(piece.matrix);
    bounds.union(box);
    return box;
  });
  const offset = bounds.getCenter(new Vector3()).negate();
  for (const piece of parts.pieces) piece.position.add(offset);
  for (const corner of corners) corner.translate(offset);
  parts.sync();
  parts.group.scale.setScalar(4.8 / bounds.getSize(new Vector3()).length());
  const rotated = new Box3();
  const size = new Vector3();
  // Frame the parts themselves, including wingtips and the propeller, instead
  // of zooming out to include the empty corners of the full bounding box.
  return () => {
    parts.group.position.set(0, 0, 0);
    parts.group.updateMatrix();
    bounds.makeEmpty();
    for (const corner of corners)
      bounds.union(rotated.copy(corner).applyMatrix4(parts.group.matrix));
    bounds.getCenter(parts.group.position).negate();
    return bounds.getSize(size);
  };
}
