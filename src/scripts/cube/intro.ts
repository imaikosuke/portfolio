import { faces } from "../../data/cube.ts";
import { faceMove } from "./model.ts";

export const introDuration = 30_000;

// Play these turns backwards before the first render, then solve the bottom
// cross, the four corner/edge pairs and finally the top layer.
const stages = [
  "R' D' F R D' L U B D F' R U' L B'",
  "U R' U R",
  "U' L U' L'",
  "U L' U L",
  "U' R U' R'",
  "F R U R' U' F'",
  "R U R' U R U U R'",
  "R U R' U' R' F R R U' R' U' R U R' F' U",
];

export const introMoves = stages.flatMap((stage) =>
  stage.split(" ").map((turn) => {
    const face = faces.find(({ key }) => key === turn[0]);
    if (!face) throw new Error("Unknown cube face: " + turn);
    return faceMove(face, turn.endsWith("'"));
  }),
);
