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

async function previewServer() {
  const { dev } = await import("astro");
  return dev({
    server: { port: 0, host: "127.0.0.1" },
    devToolbar: { enabled: false },
    logLevel: "error",
  });
}

test("the animation can be scrubbed, replayed, paused and reset", async ({
  page,
}) => {
  const server = await previewServer();
  try {
    await page.goto(`http://127.0.0.1:${String(server.address.port)}/dev/lego`);
    const slider = page.getByRole("slider", { name: "再生位置" });
    const title = page.getByRole("heading", { level: 2 });
    // With reduced motion the viewer waits for an explicit start.
    await expect(
      page.getByRole("button", { name: "再生", exact: true }),
    ).toBeVisible();
    await expect(slider).toHaveValue("0");
    await slider.fill("8");
    await expect(title).toHaveText("飛行機");
    await slider.fill("13.6");
    await expect(title).toHaveText("組み替え");
    await slider.press("End");
    await expect(title).toHaveText("ロボット");
    await page.getByRole("button", { name: "もう一度" }).click();
    await expect(title).toHaveText("開封");
    await page.getByRole("button", { name: "一時停止" }).click();
    await page.getByRole("button", { name: "最初に戻す" }).click();
    await expect(slider).toHaveValue("0");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.getByRole("button", { name: "アニメ" }).click();
    await expect(slider).not.toHaveValue("0");
    await page.getByRole("button", { name: "箱", exact: true }).click();
    await expect(slider).toBeHidden();
    await expect(title).toHaveText("パッケージ");
  } finally {
    await server.stop();
  }
});

test("the package opens, scrubs and closes around the same inventory", async ({
  page,
}) => {
  const server = await previewServer();
  try {
    await page.goto(
      `http://127.0.0.1:${String(server.address.port)}/dev/lego#box`,
    );
    const slider = page.getByRole("slider", { name: "箱の開き具合" });
    await expect(slider).toHaveValue("0");
    await expect(page.locator("[data-title]")).toHaveText("パッケージ");
    const view = page.locator("[data-view]");
    await expect(view).toHaveAttribute("data-printed", "true");
    const closed = await view.screenshot();
    await page.getByRole("button", { name: "箱を開く" }).click();
    await expect(slider).toHaveValue("100");
    const opened = await view.screenshot();
    expect(opened.equals(closed)).toBe(false);
    await slider.press("PageDown");
    await expect(slider).toHaveValue("90");
    expect((await view.screenshot()).equals(opened)).toBe(false);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.getByRole("button", { name: "箱を閉じる" }).click();
    await expect(slider).toHaveValue("0");
    await expect(page.getByRole("button", { name: "箱を開く" })).toBeVisible();
    await page.getByRole("button", { name: "飛行機" }).click();
    await expect(page.locator("[data-title]")).toHaveText("飛行機");
    await expect(slider).toBeHidden();
    await page.getByRole("button", { name: "箱", exact: true }).click();
    await expect(page).toHaveURL(/#box$/);
    await expect(slider).toHaveValue("0");
    expect((await view.screenshot()).equals(closed)).toBe(true);
  } finally {
    await server.stop();
  }
});

// This route only exists during development. Keep the production preview
// running for the other specs and check that the catalogue is absent there.
test("inspect a part, play the 400-piece preview and switch builds", async ({
  page,
  request,
}) => {
  expect((await request.get("/dev/lego")).status()).toBe(404);
  const server = await previewServer();
  try {
    await page.goto(
      `http://127.0.0.1:${String(server.address.port)}/dev/lego#one`,
    );
    const view = page.locator("[data-view]");
    const title = page.getByRole("heading", { level: 2 });
    await expect(title).toHaveText("ブロック 2 × 4");
    const top = await view.screenshot();
    const flip = page.getByRole("button", { name: "裏面" });
    await flip.click();
    const underside = await view.screenshot();
    expect(underside.equals(top)).toBe(false);
    await page
      .getByRole("button", { name: "クリアブルー", exact: true })
      .click();
    await expect(flip).toHaveAttribute("aria-pressed", "true");
    expect((await view.screenshot()).equals(underside)).toBe(false);
    await page.getByRole("button", { name: "スロープ 2×3 ホワイト" }).click();
    await expect(title).toHaveText("スロープ 2 × 3");
    await page.getByRole("button", { name: "400個" }).click();
    await expect(title).toHaveText("400個のブロック");
    const grid = await view.screenshot();
    await page.getByRole("button", { name: "動かす" }).click();
    await expect
      .poll(async () => (await view.screenshot()).equals(grid))
      .toBe(false);
    await page.getByRole("button", { name: "停止" }).click();
    await page.getByRole("button", { name: "飛行機" }).click();
    await expect(title).toHaveText("飛行機");
    await expect(page.locator("[data-number]")).toHaveText("400 PIECES");
    const plane = await view.screenshot();
    await page.getByRole("button", { name: "ロボット" }).click();
    await expect(title).toHaveText("ロボット");
    await expect(page).toHaveURL(/#robot$/);
    const robot = await view.screenshot();
    expect(robot.equals(plane)).toBe(false);
    const front = page.getByRole("button", { name: "正面" });
    await front.click();
    await expect(front).toHaveAttribute("aria-pressed", "true");
    expect((await view.screenshot()).equals(robot)).toBe(false);
    await page.getByRole("button", { name: "向きをリセット" }).click();
    await expect(page.getByRole("button", { name: "斜め" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.getByRole("button", { name: "単体" }).click();
    await expect(title).toHaveText("スロープ 2 × 3");
  } finally {
    await server.stop();
  }
});
