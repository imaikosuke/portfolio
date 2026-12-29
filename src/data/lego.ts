// X is length, Z is width. One unit is the pitch between adjacent studs.
// The origin is the centre of the open bottom, so three plates stack to a brick.
export const plateHeight = 0.4;
export const studHeight = 0.22;
export const studRadius = 0.3;

export const colors = {
  red: "#dd101c",
  yellow: "#ffbe08",
  green: "#009952",
  blue: "#065cbb",
  white: "#ebedeb",
  black: "#232932",
  clear: "#52caf5",
};

export const shapes = {
  brick: "ブロック",
  plate: "プレート",
  tile: "タイル",
  slope: "スロープ",
  round: "丸ブロック",
  button: "丸プレート",
};

export type BrickShape =
  | {
      kind: "brick" | "plate" | "tile" | "slope";
      width: number;
      length: number;
    }
  | { kind: "round" | "button"; width: 1; length: 1 };

export type Brick = BrickShape & { color: keyof typeof colors };

export function heightOf({ kind }: BrickShape) {
  return kind === "plate" || kind === "tile" || kind === "button"
    ? plateHeight
    : 3 * plateHeight;
}

export function studPositions({ kind, length, width }: BrickShape) {
  const columns = kind === "slope" ? 1 : length;
  return Array.from(
    { length: kind === "tile" ? 0 : width * columns },
    (_, i) => ({
      x: Math.floor(i / width) - (length - 1) / 2,
      z: (i % width) - (width - 1) / 2,
    }),
  );
}
