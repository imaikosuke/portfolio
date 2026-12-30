import { test, expect } from "@playwright/test";
import { Euler, Quaternion, Texture, Vector3 } from "three";
import { kit, type Build } from "../src/data/lego/kit";
import { inventory } from "../src/scripts/lego/build";
import { createBricks } from "../src/scripts/lego/model";
import { createCarton, tray } from "../src/scripts/lego/carton";
import { createAssembly, cues } from "../src/scripts/lego/assembly";

test("seeking through the unboxing and both builds preserves every brick and pose", () => {
  const model = createBricks(inventory, "set");
  const carton = createCarton({
    cover: new Texture(),
    spine: new Texture(),
    lining: new Texture(),
    end: new Texture(),
    band: new Texture(),
    underside: new Texture(),
  });
  const assembly = createAssembly(model, carton);
  const original = model.pieces.slice();
  const packed = original.map((p) =>
    p.position.clone().add(new Vector3(0, -tray.height / 2, 0)),
  );

  function checkBuild(build: Build) {
    const offGrid = kit.filter((item, i) => {
      const piece = model.pieces[i];
      if (!piece || piece !== original[i]) return true;
      const { x, y, z, yaw, front } = item[build];
      const target = new Vector3(x, y - (build === "plane" ? 3 : 13), z - 1);
      const turn = new Quaternion().setFromEuler(
        new Euler(front ? Math.PI / 2 : 0, yaw, 0),
      );
      return (
        piece.position.distanceTo(target) > 1e-6 ||
        piece.quaternion.angleTo(turn) > 1e-6 ||
        !piece.scale.equals(new Vector3(1, 1, 1))
      );
    });
    expect(offGrid.map((b) => b.id)).toEqual([]);
    expect(carton.group.visible).toBe(false);
    expect(model.group.visible).toBe(true);
  }
  try {
    assembly.seek(0);
    expect(carton.group.visible).toBe(true);
    expect(model.group.visible).toBe(false);
    assembly.seek(cues.lift);
    expect(model.pieces.map((p) => p.position)).toEqual(packed);
    expect(model.group.visible).toBe(true);
    assembly.seek(4.25);
    expect(
      model.pieces.every(
        (p) => p.position.y > carton.group.position.y + tray.height / 2,
      ),
    ).toBe(true);
    assembly.seek(cues.plane);
    checkBuild("plane");
    assembly.seek(9);
    const spinning = kit.filter(({ plane }, i) => {
      const part = model.pieces[i];
      return (
        part &&
        part.quaternion.angleTo(
          new Quaternion().setFromEuler(
            new Euler(plane.front ? Math.PI / 2 : 0, plane.yaw, 0),
          ),
        ) > 1e-6
      );
    });
    expect(spinning.length).toBeGreaterThan(0);
    expect(spinning.every((p) => p.plane.front && p.plane.z >= 16)).toBe(true);
    assembly.seek(cues.release);
    checkBuild("plane");
    assembly.seek(13.6);
    const middle = model.pieces.map((p) => p.matrix.clone());
    assembly.seek(cues.robot);
    checkBuild("robot");
    assembly.seek(cues.end);
    checkBuild("robot");
    assembly.seek(13.6);
    expect(model.pieces.map((p) => p.matrix)).toEqual(middle);
    assembly.seek(0);
    expect(model.pieces.map((p) => p.position)).toEqual(packed);
    expect(carton.group.visible).toBe(true);
  } finally {
    assembly.dispose();
    model.dispose();
    carton.dispose();
  }
});
