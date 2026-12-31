import type { Brick } from "../../data/lego.ts";

// Representative moulds used to check brick geometry at both detail levels.
export const samples: Brick[] = [
  { kind: "brick", width: 2, length: 4, color: "red" },
  { kind: "brick", width: 2, length: 2, color: "blue" },
  { kind: "brick", width: 1, length: 4, color: "yellow" },
  { kind: "brick", width: 1, length: 2, color: "green" },
  { kind: "brick", width: 1, length: 1, color: "white" },
  { kind: "plate", width: 2, length: 4, color: "blue" },
  { kind: "plate", width: 2, length: 2, color: "yellow" },
  { kind: "plate", width: 1, length: 4, color: "green" },
  { kind: "plate", width: 1, length: 2, color: "red" },
  { kind: "tile", width: 1, length: 2, color: "black" },
  { kind: "slope", width: 2, length: 3, color: "white" },
  { kind: "slope", width: 2, length: 2, color: "red" },
  { kind: "slope", width: 1, length: 2, color: "clear" },
  { kind: "round", width: 1, length: 1, color: "green" },
  { kind: "button", width: 1, length: 1, color: "yellow" },
  { kind: "brick", width: 1, length: 2, color: "clear" },
];
