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
  mount: "側面突起付きブロック",
  lens: "丸タイル",
  hub: "ドーム",
  bezel: "ライトベース",
  light: "レンズ",
};

export type BrickShape =
  | {
      kind: "brick" | "plate" | "tile" | "slope";
      width: number;
      length: number;
    }
  | { kind: "round" | "button" | "lens"; width: 1; length: 1 }
  | { kind: "mount"; width: 1; length: 2 }
  | { kind: "hub" | "bezel" | "light"; width: 2; length: 2 };

export type Brick = BrickShape & { color: keyof typeof colors };

export function heightOf({ kind }: BrickShape) {
  return kind === "plate" ||
    kind === "tile" ||
    kind === "button" ||
    kind === "bezel" ||
    kind === "light" ||
    kind === "lens"
    ? plateHeight
    : 3 * plateHeight;
}

export function studPositions({ kind, length, width }: BrickShape) {
  if (kind === "bezel") return [{ x: 0, z: 0 }];
  if (kind === "tile" || kind === "light" || kind === "lens" || kind === "hub")
    return [];
  const columns = kind === "slope" ? 1 : length;
  return Array.from({ length: width * columns }, (_, i) => ({
    x: Math.floor(i / width) - (length - 1) / 2,
    z: (i % width) - (width - 1) / 2,
  }));
}
