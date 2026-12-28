import { faces } from "../../data/cube.ts";
import { faceMove } from "./model.ts";

export const introDuration = 30_000;

// Absolute start times leave room to inspect the cube between combinations.
// Adjacent turns of the same face share one continuous half-turn curve.
function run(start: number, sequence: string, durations: number[]) {
  const turns = sequence.split(" ");
  if (turns.length !== durations.length) throw new Error("Missing turn timing");
  let at = start;
  return turns.map((turn, index) => {
    const face = faces.find(({ key }) => key === turn[0]);
    const duration = durations[index];
    if (!face || !duration) throw new Error("Invalid cube turn: " + turn);
    const move = {
      ...faceMove(face, turn.endsWith("'")),
      start: at,
      duration,
      continues: turns[index + 1] === turn,
      follows: turns[index - 1] === turn,
    };
    at += duration;
    return move;
  });
}

// Invert the same sequence before the first render to get the opening pose.
export const introMoves = [
  // Bottom cross. Start deliberately, then pick up speed.
  run(0, "R' D' F R D'", [720, 540, 370, 260, 390]),
  run(2690, "L U B D F'", [490, 280, 240, 210, 480]),
  run(4890, "R U' L B'", [650, 320, 290, 530]),

  // Insert the four corner/edge pairs.
  run(7350, "U R' U R", [580, 310, 230, 350]),
  run(9620, "U' L U' L'", [420, 290, 240, 370]),
  run(11_210, "U L' U L", [610, 390, 300, 530]),
  run(13_720, "U' R U' R'", [480, 230, 190, 310]),

  // Orient the last layer, then permute it in quick combinations.
  run(15_630, "F R U R' U' F'", [620, 410, 270, 230, 290, 510]),
  run(18_670, "R U R' U R U U R'", [520, 380, 260, 330, 410, 220, 220, 460]),
  run(22_240, "R U R' U' R' F", [620, 390, 260, 220, 310, 520]),
  run(25_180, "R R U' R' U' R", [250, 250, 370, 230, 180, 290]),
  run(27_100, "U R' F'", [570, 390, 720]),

  // Leave the last row visibly offset for a beat, then snap it into place.
  run(introDuration - 380, "U", [380]),
].flat();

export function introProgress(index: number, elapsed: number) {
  const move = introMoves[index];
  if (!move || elapsed >= move.start + move.duration) return 1;
  if (elapsed <= move.start) return 0;
  const t = (elapsed - move.start) / move.duration;
  if (move.continues) return 1 - Math.cos((t * Math.PI) / 2);
  if (move.follows) return Math.sin((t * Math.PI) / 2);
  return t * t * (3 - 2 * t);
}
