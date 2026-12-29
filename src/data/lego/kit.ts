import { plateHeight, type Brick, type BrickShape } from "../lego.ts";
import { planeCourses } from "./plane.ts";
import { robotCourses } from "./robot.ts";

type Color = Brick["color"];
type Face = "right" | "left" | "front" | "back";
type Footprint = [
  x: number,
  z: number,
  across: number,
  deep: number,
  color: Color,
];
type Placement =
  | [...Footprint, kind: "slope", lowEdge: Face]
  | [...Footprint, kind: "mount", attachment: "lamp" | "hub"]
  | [
      ...Footprint,
      kind: "brick" | "plate" | "tile" | "button" | "round" | "lens",
    ];

// One course per starting height in plates. Each entry gives the lower X/Z
// corner and footprint in studs. Mirror the right half; a negative X denotes
// a single piece straddling the centre line. The nose and face point along +Z.
export type Course = [level: number, ...Placement[]];
export type Build = "plane" | "robot";

export interface Pose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  front: boolean;
}

interface Placed {
  brick: Brick;
  pose: Pose;
}

function dimensions(row: Placement): BrickShape {
  const [, , across, deep, , kind, face] = row;
  if (kind === "lens" || kind === "button" || kind === "round") {
    if (across !== 1 || deep !== 1) throw new Error("Invalid round footprint");
    return { kind, width: 1, length: 1 };
  }
  if (kind === "mount") {
    if (across !== 2 || deep !== 1) throw new Error("Invalid socket footprint");
    return { kind, width: 1, length: 2 };
  }
  const alongZ = face ? face === "front" || face === "back" : deep > across;
  return {
    kind,
    width: alongZ ? across : deep,
    length: alongZ ? deep : across,
  };
}

function expand(build: Build) {
  const courses = build === "plane" ? planeCourses : robotCourses;
  const parts: Placed[] = [];
  for (const [level, ...rows] of courses) {
    for (const row of rows) {
      const [x, z, across, deep, color, kind, detail] = row;
      if (x < 0 && x * 2 !== -across)
        throw new Error("Off-centre cross member");
      const shape = dimensions(row);
      const brick = { ...shape, color };
      for (const side of x < 0 ? [1] : [1, -1]) {
        const turns = { right: 1 - side, left: 1 + side, front: -1, back: 1 };
        const turn = kind === "slope" ? turns[detail] : deep > across ? 1 : 0;
        const pose = {
          x: side * (x + across / 2),
          y: level * plateHeight,
          z: z + deep / 2,
          yaw: (turn * Math.PI) / 2,
          front: false,
        };
        // Stagger the robot's legs a stud either side of the hip line.
        if (build === "robot" && level < 19 && Math.abs(pose.x) < 6)
          pose.z += side;
        parts.push({ brick, pose });
        if (kind === "mount") attach(parts, pose, detail, build);
      }
    }
  }
  return parts;
}

// These subassemblies point out of a side stud. Their local +Y is world +Z.
// The first 2×2 plate engages the single axle with its central tube.
function attach(
  parts: Placed[],
  mount: Pose,
  attachment: "lamp" | "hub",
  build: Build,
) {
  const plane = build === "plane";
  const angle = plane ? -0.49 : 0;
  function add(brick: Brick, layer: number, yaw = angle, u = 0, v = 0) {
    const x = mount.x + u * Math.cos(yaw) + v * Math.sin(yaw);
    const y =
      mount.y + 1.5 * plateHeight + u * Math.sin(yaw) - v * Math.cos(yaw);
    parts.push({
      brick,
      pose: { x, y, z: mount.z + 0.5 + layer * plateHeight, front: true, yaw },
    });
  }
  if (attachment === "lamp") {
    add({ kind: "bezel", width: 2, length: 2, color: "white" }, 0, 0);
    add({ kind: "light", width: 2, length: 2, color: "clear" }, 1, 0);
    return;
  }
  add({ kind: "plate", width: 2, length: 2, color: "black" }, 0);
  if (plane) {
    for (let i = 0; i < 4; i++) {
      const yaw = angle + (i * Math.PI) / 2;
      add(
        { kind: "plate", width: 1, length: 6, color: "black" },
        1,
        yaw,
        3,
        0.5,
      );
      add(
        { kind: "tile", width: 1, length: 4, color: "black" },
        2,
        yaw,
        3,
        0.5,
      );
      add(
        { kind: "tile", width: 1, length: 1, color: "yellow" },
        2,
        yaw,
        5.5,
        0.5,
      );
    }
  }
  add({ kind: "plate", width: 2, length: 2, color: "yellow" }, plane ? 2 : 1);
  add({ kind: "hub", width: 2, length: 2, color: "yellow" }, plane ? 3 : 2);
}

function signature({ brick }: Placed) {
  return [brick.kind, brick.width, brick.length, brick.color].join("-");
}

// Match once by exact part number and colour. Keep one inventory indexed by
// stable ID so an animator only ever switches transforms, never meshes.
function assemble() {
  const plane = expand("plane");
  const robot = expand("robot");
  if (plane.length !== robot.length) throw new Error("Part count mismatch");
  const stock = Map.groupBy(robot, signature);
  return plane.map((part) => {
    const key = signature(part);
    const matches = stock.get(key);
    if (!matches) throw new Error("Missing part " + key);
    const other = matches.shift();
    if (!other) throw new Error("Too few parts of type " + key);
    return {
      id: key + "-" + String(matches.length),
      brick: part.brick,
      plane: part.pose,
      robot: other.pose,
    };
  });
}

export const kit = assemble();
