import { expect, test, type Page } from "@playwright/test";
import {
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Scene,
} from "three";
import {
  createCube,
  inverse,
  scramble,
  type Move,
} from "../src/scripts/cube/model";
import {
  introDuration,
  introMoves,
  introProgress,
} from "../src/scripts/cube/intro";
import { expectMessage, openPage, phone, settle } from "./site";

test("intro alternates bursts and holds without overlapping turns or drifting past 30s", () => {
  let end = 0;
  let holds = 0;
  let halfTurns = 0;
  const durations = introMoves.map((move) => move.duration);
  expect(Math.max(...durations)).toBeGreaterThan(2 * Math.min(...durations));
  for (const [index, move] of introMoves.entries()) {
    expect(move.start).toBeGreaterThanOrEqual(end);
    if (move.start > end) {
      holds++;
      expect(introProgress(index, (end + move.start) / 2)).toBe(0);
    }
    end = move.start + move.duration;
    expect(introProgress(index, move.start)).toBe(0);
    expect(introProgress(index, end)).toBe(1);
    if (move.continues) {
      halfTurns++;
      // The shared midpoint of a half-turn should have nonzero, continuous speed.
      const before = 1 - introProgress(index, end - 1);
      expect(before).toBeGreaterThan(0.001);
      expect(introProgress(index + 1, end + 1)).toBeCloseTo(before, 6);
    }
  }
  expect(holds).toBeGreaterThan(0);
  expect(halfTurns).toBeGreaterThan(0);
  expect(end).toBe(introDuration);
  expect(end).toBe(30_000);
});

test("every turn preserves the grid and reversing all turns restores every transform", () => {
  const scene = new Scene();
  const cube = createCube(scene);
  const pieces = [...scene.children];
  const grid = () =>
    pieces.map((piece) => piece.position.toArray().join(",")).sort();
  const transforms = () => {
    scene.updateMatrixWorld(true);
    return pieces.map((piece) => piece.matrixWorld.toArray());
  };
  const home = transforms();
  const expected = grid();
  expect(new Set(expected).size).toBe(27);
  let stickers = 0;
  for (const piece of pieces) {
    if (!(piece instanceof Mesh) || !Array.isArray(piece.material))
      throw new Error("Expected a multi-material cubie");
    const materials: unknown[] = piece.material;
    const [body, ...tiles] = materials;
    expect(body).toBeInstanceOf(MeshStandardMaterial);
    expect(tiles).toHaveLength(piece.position.lengthSq());
    for (const tile of tiles) expect(tile).toBeInstanceOf(MeshPhysicalMaterial);
    stickers += tiles.length;
  }
  expect(stickers).toBe(54);
  const moves: Move[] = [];
  for (let i = 0; i < 5; i++) {
    const randomMoves = scramble();
    expect(randomMoves).toHaveLength(20);
    moves.push(...randomMoves, { axis: "z", layer: 0, direction: 1 });
  }
  for (const move of [...moves, ...moves.toReversed().map(inverse)]) {
    const turn = cube.begin(move);
    const pivot = scene.children.find((child) => child instanceof Group);
    expect(pivot?.children).toHaveLength(9);
    turn.rotate(0.43);
    turn.finish(move.direction);
    expect(scene.children).toHaveLength(27);
    expect(pieces.every((piece) => piece.parent === scene)).toBe(true);
    expect(grid()).toEqual(expected);
  }
  expect(transforms()).toEqual(home);
  cube.dispose();
});

async function openCube(page: Page, path = "/#about") {
  await openPage(page, path);
  await page.locator('[data-badge="cube"]').click();
  const cube = page.getByRole("group", { name: "ルービックキューブ" });
  await expect(cube).toHaveAttribute("aria-busy", "false");
  await settle(page);
  const canvas = cube.locator("canvas");
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Missing cube");
  const image = () => canvas.screenshot();
  const solve = cube.getByRole("button", { name: "解決" });
  const mix = cube.getByRole("button", { name: "混ぜる" });
  return { cube, solve, mix, image, bounds };
}

async function pausePlayback(page: Page) {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  // Keep rendering and assertions from advancing the playback clock.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
}

test("the opening solve starts after arrival and finishes at 30.0s even across skipped frames", async ({
  page,
}) => {
  await page.clock.install();
  const { cube, mix, solve, image } = await openCube(page);
  const solved = await image();
  const badge = page.locator('[data-badge="cube"]');
  await expectMessage(page, "cube");
  await badge.click();
  await settle(page);
  await expectMessage(page, "about");
  await pausePlayback(page);
  await badge.click();
  await expect(cube).toHaveAttribute("aria-busy", "true");
  await settle(page);
  const timer = cube.getByRole("timer");
  await expect(timer).toBeHidden();
  await expect(mix).toBeDisabled();
  await expect(solve).toBeDisabled();
  expect(await image()).not.toEqual(solved);
  await page.clock.fastForward(600);
  await expect(timer).toHaveText("0.0s");
  await expectMessage(page, "cube");
  await page.clock.fastForward(21_000);
  await expect(timer).toHaveText("21.0s");
  await expect(mix).toBeDisabled();
  await page.clock.fastForward(9000);
  await expect(timer).toHaveText("30.0s");
  await expect(mix).toBeEnabled();
  await expect(solve).toBeDisabled();
  expect(await image()).toEqual(solved);
  await page.clock.fastForward(1500);
  await expect(timer).toBeHidden();
  await expect(page.locator(".greeting")).toHaveCSS("opacity", "1");
  await expectMessage(page, "cube");
});

test("only two buttons are shown and Shift reverses every keyboard turn", async ({
  page,
}) => {
  const { cube, solve, image } = await openCube(page, "/contact#about");
  await expect(cube.getByRole("button")).toHaveCount(2);
  await expect(cube.getByRole("timer")).toBeHidden();
  const solved = await image();
  for (const face of ["U", "D", "L", "R", "F", "B"]) {
    await page.keyboard.press(face.toLowerCase());
    expect(await image()).not.toEqual(solved);
    await page.keyboard.press("Shift+" + face);
    expect(await image()).toEqual(solved);
  }
  await solve.click();
  await expect(solve).toBeDisabled();
});

test("scrambling locks inputs and solve undoes both the scramble and manual moves", async ({
  page,
}) => {
  await page.clock.install();
  const { cube, mix, solve, image } = await openCube(page);
  const solved = await image();
  await pausePlayback(page);
  await mix.click();
  await expect(cube).toHaveAttribute("aria-busy", "true");
  await expect(mix).toBeDisabled();
  await expect(solve).toBeDisabled();
  await page.keyboard.press("d");
  await page.clock.fastForward(20 * 94);
  await expect(solve).toBeEnabled();
  expect(await image()).not.toEqual(solved);
  await page.keyboard.press("f");
  await expect(cube).toHaveAttribute("aria-busy", "true");
  await page.clock.fastForward(245);
  await expect(solve).toBeEnabled();
  await solve.click();
  await page.clock.fastForward(21 * 126);
  await expect(cube).toHaveAttribute("aria-busy", "false");
  await expect(solve).toBeDisabled();
  await expect(cube.getByRole("timer")).toBeHidden();
  expect(await image()).toEqual(solved);
});

test("closing About during playback tears down the current turn and shortcuts", async ({
  page,
}) => {
  await page.clock.install();
  const { cube, mix, solve } = await openCube(page);
  await pausePlayback(page);
  await mix.click();
  await expect(cube).toHaveAttribute("aria-busy", "true");
  await page.keyboard.press("Escape");
  await page.clock.resume();
  await expect(cube).toBeHidden();
  await expectMessage(page, "greeting");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: /About/ }).click();
  await expectMessage(page, "about");
  await page.locator('[data-badge="cube"]').click();
  await expect(cube).toHaveAttribute("aria-busy", "false");
  await expect(solve).toBeDisabled();
  await page.keyboard.press("b");
  await expect(solve).toBeEnabled();
});

test("dragging empty space orbits, dragging a tile turns a slice, and resizing preserves play", async ({
  page,
}) => {
  const { solve, image, bounds } = await openCube(page);
  const start = await image();
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(bounds.x + 15, y);
  await page.mouse.down();
  await page.mouse.move(bounds.x + 120, y, { steps: 5 });
  await page.mouse.up();
  const rotated = await image();
  expect(rotated).not.toEqual(start);
  await expect(solve).toBeDisabled();
  const x = bounds.x + bounds.width * 0.5;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 85, y, { steps: 5 });
  await page.mouse.up();
  await expect(solve).toBeEnabled();
  expect(await image()).not.toEqual(rotated);
  await solve.click();
  await expect(solve).toBeDisabled();
  expect(await image()).toEqual(rotated);
  await page.keyboard.press("r");
  await page.setViewportSize(phone);
  await expect(page.locator("#about-panel #rubiks-cube canvas")).toBeVisible();
  await expect(solve).toBeEnabled();
  await solve.click();
  await expect(solve).toBeDisabled();
});
