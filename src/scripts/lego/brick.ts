import {
  heightOf,
  plateHeight,
  studHeight,
  studPositions,
  studRadius,
  type BrickShape,
} from "../../data/lego.ts";

const { BufferGeometry, Float32BufferAttribute } = await import("three");

// Trace the mould from inside to outside. The last two coordinates describe
// the surface normal in the radial/vertical plane, independent of tessellation.
type Section = [
  radius: number,
  y: number,
  outward: number,
  up: number,
  light?: number,
];

class Shell {
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly colors: number[] = [];
  private readonly indices: number[] = [];

  point(
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    light = 1,
  ) {
    const scale = 1 / Math.hypot(nx, ny, nz);
    this.positions.push(x, y, z);
    this.normals.push(nx * scale, ny * scale, nz * scale);
    this.colors.push(light, light, light);
  }

  // Every ring starts at +Z and winds towards +X. Reuse the vertices at
  // the seams so the highlights can run continuously around the part.
  sweep(profile: Section[], ring: (section: Section) => void) {
    const start = this.positions.length / 3;
    let previous = start;
    for (const section of profile) {
      const current = this.positions.length / 3;
      ring(section);
      const count = current - previous;
      for (let i = 0; i < count; i++) {
        const j = (i + 1) % count;
        this.indices.push(
          previous + i,
          previous + j,
          current + i,
          current + i,
          previous + j,
          current + j,
        );
      }
      previous = current;
    }
    return { start, end: previous, size: this.positions.length / 3 - previous };
  }

  // Pair corresponding front and back vertices. This keeps triangles on
  // their own side of the break between a slope and its studded landing.
  lid(start: number, size: number, bottom: boolean) {
    for (let i = 0; i < size / 2 - 1; i++) {
      const a = start + i;
      const b = start + size - 1 - i;
      if (bottom) this.indices.push(a, b, a + 1, b, b - 1, a + 1);
      else this.indices.push(a, a + 1, b, b, a + 1, b - 1);
    }
  }

  disk(start: number, size: number, bottom: boolean) {
    for (let i = 1; i < size - 1; i++) {
      if (bottom) this.indices.push(start, start + i + 1, start + i);
      else this.indices.push(start, start + i, start + i + 1);
    }
  }

  geometry() {
    const geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new Float32BufferAttribute(this.positions, 3),
    );
    geometry.setAttribute(
      "normal",
      new Float32BufferAttribute(this.normals, 3),
    );
    geometry.setAttribute("color", new Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.indices);
    return geometry;
  }
}

// Leave room for a neighbouring piece and for the studs below. The internal
// roof on a plate must still clear a stud when the rims touch.
const outside = 0.49;
const inside = studRadius + 0.006;
const roof = 0.13;

function rectangularBody(shell: Shell, shape: BrickShape, corners: number) {
  const { length, width, kind } = shape;
  const height = heightOf(shape);
  const run = (length - 1) / 2;
  const span = (width - 1) / 2;
  const slope = kind === "slope" ? (height - plateHeight) / (length - 1) : 0;
  const ridge = 0.5 - run;
  const drop = (x: number) => Math.max(0, x - ridge) * slope;
  const section: Section[] = [
    [inside - 0.014, height - roof, 0, -1, 0.46],
    [inside, height - roof - 0.014, -1, 0, 0.5],
    [inside, 0.012, -1, 0, 0.84],
    [inside + 0.012, 0, 0, -1, 0.96],
    [outside - 0.015, 0, 0, -1, 0.58],
    [outside - 0.004, 0.004, 1, -1, 0.7],
    [outside, 0.015, 1, 0, 0.88],
    [outside, 0.065, 1, 0],
    [outside, height - 0.023, 1, 0],
    [outside - 0.006, height - 0.006, 1, 1],
    [outside - 0.023, height, 0, 1],
  ];

  if (kind === "tile") {
    // Recess the lower edge of a tile to leave a fine removal groove.
    section.splice(
      4,
      4,
      [outside - 0.043, 0, 0, -1],
      [outside - 0.03, 0.013, 1, 0, 0.76],
      [outside - 0.03, 0.045, 1, 0, 0.62],
      [outside - 0.01, 0.05, 0, -1],
      [outside, 0.06, 1, 0],
    );
  }

  const { start, end, size } = shell.sweep(
    section,
    ([r, y, out, up, light]) => {
      const bevel = Math.max(0.016, r - outside + 0.039);
      const upper = y > 0.1;
      function vertex(x: number, z: number, dx: number, dz: number) {
        const tilt = upper && x > ridge ? slope : 0;
        shell.point(
          x,
          upper ? y - drop(x) : y,
          z,
          dx * out + tilt * up,
          up,
          dz * out,
          light,
        );
      }
      for (const side of [1, -1]) {
        for (const sign of [-1, 1]) {
          const direction = side * sign;
          for (let i = 0; i <= corners; i++) {
            const angle = ((i / corners + (sign - 1) / 2) * Math.PI) / 2;
            const dx = side * Math.sin(angle);
            const dz = side * Math.cos(angle);
            vertex(
              direction * (run + r - bevel) + bevel * dx,
              side * (span + r - bevel) + bevel * dz,
              dx,
              dz,
            );
          }
          if (slope && sign === -1) {
            vertex(ridge - side * 0.01, side * (span + r), 0, side);
            vertex(ridge + side * 0.01, side * (span + r), 0, side);
          }
        }
      }
    },
  );
  shell.lid(start, size, true);
  shell.lid(end, size, false);
  return drop;
}

// The flats, not the vertices, determine clearance inside a polygonal bore.
function boreRadius(sides: number) {
  return inside / Math.cos(Math.PI / sides);
}

function roundBody(shell: Shell, shape: BrickShape, sides: number) {
  const height = heightOf(shape);
  const bore = boreRadius(sides);
  const profile: Section[] = [
    [bore - 0.012, height - roof, 0, -1, 0.5],
    [bore, height - roof - 0.012, -1, 0, 0.55],
    [bore, 0.012, -1, 0, 0.85],
    [bore + 0.012, 0, 0, -1],
  ];
  if (shape.kind === "bezel" || shape.kind === "light") {
    const radius = shape.kind === "bezel" ? 0.88 : 0.7;
    profile.push(
      [radius - 0.035, 0, 0, -1],
      [radius, 0.035, 1, 0],
      [radius, height - 0.12, 1, 0],
      [radius - 0.035, height - 0.035, 1, 1],
      [radius - 0.12, height, 0, 1],
    );
  } else
    profile.push(
      [0.384, 0, 0, -1],
      [0.4, 0.016, 1, 0],
      [0.4, 0.222, 1, 0, 0.78],
      [0.41, 0.232, 0, -1, 0.85],
      [0.477, 0.232, 0, -1],
      [outside, 0.245, 1, 0],
      [outside, height - 0.02, 1, 0],
      [0.484, height - 0.006, 1, 1],
      [0.47, height, 0, 1],
    );
  const { start, end } = shell.sweep(profile, circle(shell, sides, 0, 0));
  shell.disk(start, sides, true);
  shell.disk(end, sides, false);
}

// The centre tube of the spinner grips four studs. Its larger skirt clears
// their tops before the curved cap starts.
function dome(shell: Shell, sides: number) {
  const profile: Section[] = [
    [0.3, 0.55, 0, -1, 0.4],
    [0.31, 0.53, -1, 0, 0.52],
    [0.31, 0.012, -1, 0, 0.78],
    [0.32, 0, 0, -1],
    [0.39, 0, 0, -1],
    [0.403, 0.014, 1, 0],
    [0.403, 0.23, 1, 0, 0.7],
    [0.42, 0.24, 0, -1],
    [0.96, 0.24, 0, -1],
    [0.98, 0.26, 1, 0],
  ];
  for (let i = 0; i <= 10; i++) {
    const a = (Math.PI * i) / 20;
    profile.push([
      0.12 + 0.86 * Math.cos(a),
      0.34 + 0.86 * Math.sin(a),
      Math.cos(a),
      Math.sin(a),
    ]);
  }
  const { start, end } = shell.sweep(profile, circle(shell, sides, 0, 0));
  shell.disk(start, sides, true);
  shell.disk(end, sides, false);
}

function circle(
  shell: Shell,
  sides: number,
  x: number,
  z: number,
  drop?: (x: number) => number,
) {
  return ([r, y, out, up, light]: Section) => {
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * Math.PI) / sides;
      const dx = Math.sin(angle);
      const dz = Math.cos(angle);
      const px = x + r * dx;
      const py = drop && y > 0.1 ? y - drop(px) : y;
      shell.point(px, py, z + r * dz, dx * out, up, dz * out, light);
    }
  };
}

function supports(
  shell: Shell,
  shape: BrickShape,
  sides: number,
  drop: (x: number) => number,
) {
  const { width, length } = shape;
  const top = heightOf(shape) - roof + 0.005;
  const tube = width > 1 && length > 1;
  const bore = boreRadius(sides);
  // Tubes fit between four adjacent studs. A single row only has space
  // for solid posts halfway between two studs.
  const r = (tube ? Math.SQRT1_2 : 0.5) - studRadius - 0.004;
  const profile: Section[] = tube
    ? [
        [bore, top, -1, 0, 0.4],
        [bore, 0.024, -1, 0, 0.8],
        [bore + 0.01, 0.014, 0, -1],
      ]
    : [];
  profile.push(
    [r - 0.012, 0.014, 0, -1],
    [r, 0.026, 1, 0, 0.95],
    [r, top, 1, 0, 0.52],
  );
  if (length === 1 && width === 1) return;
  const rows = Math.max(1, width - 1);
  const columns = Math.max(1, length - 1);
  for (let i = 0; i < columns; i++) {
    for (let j = 0; j < rows; j++) {
      const x = i - (columns - 1) / 2;
      const z = j - (rows - 1) / 2;
      const { start } = shell.sweep(profile, circle(shell, sides, x, z, drop));
      if (!tube) shell.disk(start, sides, true);
    }
  }
}

export function brickGeometry(shape: BrickShape, detail: "close" | "set") {
  if (
    ![shape.width, shape.length].every(
      (n) => Number.isSafeInteger(n) && n >= 1,
    ) ||
    (shape.kind === "slope" && shape.length < 2)
  ) {
    throw new RangeError("Invalid brick dimensions");
  }
  const shell = new Shell();
  const close = detail === "close";
  const sides = close ? 48 : 12;
  const height = heightOf(shape);
  if (shape.kind === "hub") {
    dome(shell, sides * 2);
  } else if (
    shape.kind === "bezel" ||
    shape.kind === "light" ||
    shape.kind === "round" ||
    shape.kind === "button" ||
    shape.kind === "lens"
  ) {
    roundBody(shell, shape, shape.width === 2 ? sides * 2 : sides);
  } else {
    const drop = rectangularBody(shell, shape, close ? 5 : 1);
    supports(shell, shape, sides, drop);
  }

  addStuds(shell, shape, height, sides, close);
  return shell.geometry();
}

function addStuds(
  shell: Shell,
  shape: BrickShape,
  height: number,
  sides: number,
  close: boolean,
) {
  const r = studRadius;
  const top = height + studHeight;
  const profile: Section[] = [
    [r + 0.016, height, 0, 1, 0.74],
    [r, height + 0.016, 1, 0, 0.76],
    [r, top - 0.019, 1, 0],
    [r - 0.019, top, 0, 1],
  ];
  if (close) {
    // Round over the lip and dish the cap slightly to catch grazing light.
    profile.splice(3, 0, [r - 0.005, top - 0.005, 1, 1]);
    profile.push(
      [r - 0.035, top - 0.001, -0.065, 1],
      [r - 0.075, top - 0.003, 0, 1],
    );
  }
  for (const { x, z } of studPositions(shape)) {
    const { end } = shell.sweep(profile, circle(shell, sides, x, z));
    shell.disk(end, sides, false);
  }
  if (shape.kind === "mount") {
    const { end } = shell.sweep(profile, ([radius, y, out, up, light]) => {
      for (let i = 0; i < sides; i++) {
        const x = Math.sin((i * 2 * Math.PI) / sides);
        const dy = -Math.cos((i * 2 * Math.PI) / sides);
        shell.point(
          radius * x,
          height / 2 + radius * dy,
          outside + y - height,
          out * x,
          out * dy,
          up,
          light,
        );
      }
    });
    shell.disk(end, sides, false);
  }
}
