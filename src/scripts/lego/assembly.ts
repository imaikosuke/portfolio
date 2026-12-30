import type { Object3D, Quaternion, Vector3 } from "three";
import { kit, type Pose } from "../../data/lego/kit.ts";
import { heightOf } from "../../data/lego.ts";
import { pack, tray, type createCarton } from "./carton.ts";
import type { createBricks } from "./model.ts";

const {
  Box3,
  Group,
  Euler,
  Quaternion: Rotation,
  Vector3: Point,
  MathUtils,
} = await import("three");

// All cues are in seconds. Sampling the same instant always produces the same
// 400 transforms, including when seeking backwards through a change of model.
export const cues = {
  open: 1.05,
  lift: 2.85,
  plane: 7.65,
  release: 10.55,
  robot: 15.95,
  end: 17,
};

const turn = 2 * Math.PI;
const { lerp, smoothstep: smooth, smootherstep: glide } = MathUtils;
const forward = new Point(0, 0, 1);
const haloBasis = new Rotation()
  .setFromEuler(new Euler(0.25, -0.43, 0))
  .invert();

function target(pose: Pose, y: number) {
  return {
    position: new Point(pose.x, pose.y - y, pose.z - 1),
    rotation: new Rotation().setFromEuler(
      new Euler(pose.front ? Math.PI / 2 : 0, pose.yaw, 0),
    ),
    normal: new Point(0, pose.front ? 0 : 1, pose.front ? 1 : 0),
  };
}

type Target = ReturnType<typeof target>;

// Build belly and spars first. The sweep runs out along both wings before
// finishing the canopy, the fin, and the four blades at the nose.
function planeTime(p: Pose) {
  if (p.front)
    return p.z >= 16 ? 7.24 + (p.z - 16) * 0.33 : 6.42 + (p.z - 8) * 0.24;
  const wing = Math.abs(p.x);
  if (wing > 5 && p.z > -7) return 5.11 + (wing - 5) * 0.069 + p.y * 0.18;
  if (p.z < -8) return 5.21 + (-p.z - 8) * 0.066 + p.y * 0.142;
  return 4.84 + (p.y + 0.8) * 0.245 + Math.abs(p.z) * 0.025;
}

function robotTime(p: Pose) {
  if (p.front && p.x === 0) return 15.79 + (p.z - 4) * 0.2;
  if (p.front) return 15.52 + (p.z - 3) * 0.24;
  // Fingers and forearms reach out from the shoulders after the torso.
  if (Math.abs(p.x) > 5.8 && p.y < 13) return 14.55 + (13 - p.y) * 0.075;
  return 12.64 + p.y * 0.111;
}

function track(piece: Object3D, i: number) {
  const item = kit[i];
  if (!item) throw new Error("Missing assembly target");
  const { plane: p, robot: r } = item;
  const plane = target(p, 3),
    robot = target(r, 13);
  const start = piece.position.clone();
  start.y -= tray.height / 2;
  const initial = piece.quaternion.clone();
  const center = new Point(0, heightOf(item.brick) / 2, 0)
    .applyQuaternion(initial)
    .add(start);
  const side = Math.sign(r.x || p.x) || (i % 2 ? 1 : -1);
  const rotor = p.front && p.z >= 16;
  const land = Math.min(cues.plane, planeTime(p));
  const fit = robotTime(r);
  const lift = cues.lift + (0.5 - center.y / tray.height) * 0.84;
  const detach =
    cues.release +
    (p.front ? 0 : Math.max(0, 0.85 - Math.abs(p.x) * 0.026 - p.y * 0.057));
  // Leave spaces between courses and between the blades and their backing
  // plate. Each brick is already square to its neighbours before it lands.
  const deck = rotor
    ? new Point(p.x * 1.22, (p.y - 3) * 1.22 + 0.6, 19 + 2.65 * (p.z - 16))
    : new Point(p.x * 1.52, p.y * 2.04 + 1.55, (p.z - 1) * 1.32);
  if (r.y < 13 && Math.abs(r.x) > 5.8) robot.normal.y = -1;
  const loose = new Rotation().setFromEuler(
    new Euler(Math.sin(i * 4.315) * 0.7, Math.cos(i * 7.94) * 0.58, 0),
  );
  return {
    piece,
    start,
    initial,
    plane,
    robot,
    rotor,
    lift,
    land,
    detach,
    fit,
    deck,
    side,
    angle: 0,
    radius: 0,
    depth: 0,
    tilt: loose,
  };
}

type Track = ReturnType<typeof track>;

// Spread the parts over concentric tracks. Boots travel around the lower
// arcs and the helmet around the top, so the centre stays clear as the
// robot grows. Neighbours occupy different radii and depth planes.
function arrange(tracks: Track[]) {
  for (const side of [-1, 1]) {
    const arc = tracks
      .filter((b) => b.side === side)
      .sort((a, b) => a.fit - b.fit);
    for (const [i, b] of arc.entries()) {
      b.angle = (side * Math.PI * (i + 0.5)) / arc.length;
      b.radius = 14.6 + 3 * (i % 5);
      b.depth = ((i % 3) - 1) * 8.5;
    }
  }
}

// A piece straightens before contact, then travels the last few studs along
// the socket axis. The small final drop helps individual connections read.
function seat(piece: Object3D, to: Target, t: number) {
  const align = glide(t, 0, 0.78);
  piece.position.lerp(to.position, align);
  piece.position.addScaledVector(
    to.normal,
    align * 1.25 * (1 - smooth(t, 0.76, 1)),
  );

  piece.quaternion.slerp(to.rotation, glide(t, 0, 0.66));
}

function takeoff(b: Track, now: number, boxY: number) {
  const { piece, start, initial, lift, deck, plane, land } = b;
  const age = now - lift;
  // Lift each tier straight out before allowing lateral or angular movement.
  // The descending carton and the launch share the same frame of reference.
  const height = lerp(boxY, 18, smooth(age, 0, 0.68));
  const rise = glide(age, 0.5, 1.33);
  piece.position.copy(start);
  piece.position.y += height;
  piece.position.lerp(deck, rise);
  piece.position.y += Math.sin(Math.PI * rise) * 3;
  piece.quaternion.slerpQuaternions(initial, plane.rotation, rise);
  const drop = (now - land + 0.72) / 0.72;
  if (drop > 0) seat(piece, b.plane, drop);
}

function rebuild(b: Track, now: number, point: Vector3, orbit: Quaternion) {
  const { piece, angle, radius, depth, plane, detach, fit, tilt } = b;
  const spread = glide(now, detach + 0.14, detach + 1.07);
  const phase = angle + 0.62 * (glide(now, 11, 15.7) - 0.5);
  orbit.setFromAxisAngle(forward, phase).premultiply(haloBasis).multiply(tilt);
  point
    .set(radius * Math.sin(phase), -radius * 0.86 * Math.cos(phase), depth)
    .applyQuaternion(haloBasis);
  piece.position
    .copy(plane.position)
    .addScaledVector(plane.normal, 2.1 * smooth(now, detach, detach + 0.29));
  piece.position.lerp(point, spread);
  piece.position.z += 5 * Math.sin(Math.PI * spread);
  piece.quaternion.slerpQuaternions(plane.rotation, orbit, spread);
  const t = (now - fit + 0.86) / 0.86;
  if (t > 0) {
    seat(piece, b.robot, t);
    if (b.robot.normal.z)
      piece.position.z += 6 * Math.sin(Math.PI * glide(t, 0, 0.78));
    // Route the hands around the outside of the shoulder armour.
    if (b.robot.normal.y < 0)
      piece.position.x += b.side * 6 * Math.sin(Math.PI * glide(t, 0, 0.78));
  }
}

function sample(
  b: Track,
  now: number,
  boxY: number,
  propeller: Quaternion,
  point: Vector3,
  orbit: Quaternion,
) {
  const { piece, plane, robot } = b;
  if (now < b.land) {
    takeoff(b, now, boxY);
  } else if (now <= b.detach) {
    piece.position.copy(plane.position);
    piece.quaternion.copy(plane.rotation);
    if (b.rotor) {
      piece.position.applyQuaternion(propeller);
      piece.quaternion.premultiply(propeller);
    }
  } else if (now < b.fit) {
    rebuild(b, now, point, orbit);
  } else {
    piece.position.copy(robot.position);
    piece.quaternion.copy(robot.rotation);
  }
}

export function createAssembly(
  parts: ReturnType<typeof createBricks>,
  carton: ReturnType<typeof createCarton>,
) {
  pack(parts);
  const group = new Group();
  const stage = new Group();
  group.add(stage);
  stage.add(carton.group, parts.group);
  carton.group.rotation.set(0, 0, 0);
  carton.group.scale.setScalar(1);
  const tracks = parts.pieces.map(track);
  arrange(tracks);
  const orbit = new Rotation();
  const propeller = new Rotation();
  const point = new Point();
  const extent = new Point();
  const bounds = new Box3();
  const scale = 0.0625;
  stage.scale.setScalar(scale);

  function seek(time: number) {
    const now = MathUtils.clamp(time, 0, cues.end);
    const opening = glide(now, cues.open, 2.72);
    const exit = glide(now, 3.43, 5.04);
    const boxY = -88 * exit - 110 * glide(now, 4.82, 5.54);
    carton.group.visible = now < 5.54;
    carton.fold((now - cues.open) / 1.67);
    parts.group.visible = now > cues.open;
    propeller.setFromAxisAngle(
      forward,
      -turn * 3 * glide(now, cues.plane + 0.12, cues.release - 0.09),
    );
    for (const b of tracks) sample(b, now, boxY, propeller, point, orbit);
    parts.sync();

    const lift = glide(now, 2.5, 4.48);
    const approach = glide(now, 5.21, 7.95);
    const flight = Math.sin(Math.PI * glide(now, cues.plane, cues.release));
    const turnBack = glide(now, 10.46, 12.45);
    const finish = glide(now, 13.9, 16.6);
    stage.rotation.set(
      1.01 -
        0.2 * opening -
        0.4 * lift +
        0.12 * approach -
        0.11 * flight -
        0.28 * turnBack -
        0.04 * finish,
      -0.275 +
        0.07 * opening -
        0.33 * lift -
        0.285 * approach +
        0.31 * flight +
        0.39 * turnBack +
        0.06 * finish,
      0.085 * flight,
      "ZXY",
    );
    stage.position
      .set(
        -1.6 * approach * (1 - turnBack),
        -13 * opening * (1 - lift) -
          6.65 * lift * (1 - approach) +
          flight * -0.28 +
          0.5 * finish,
        0,
      )
      .multiplyScalar(scale);
    // Start pulling back before the front tab swings towards the camera.
    const reveal = glide(now, 0.68, 2.6);
    const expand = glide(now, 10.26, 11.73);
    const close = glide(now, 13.23, 16.05);
    extent.set(
      46 +
        17 * reveal -
        28 * approach +
        25 * expand -
        36 * close +
        flight * 5.7,
      35 +
        30 * reveal -
        41 * approach +
        29 * expand -
        24 * glide(now, 14.03, 16.37) +
        flight * 1.6,
      0,
    );
    extent.multiplyScalar(scale);
    if (Math.abs(group.quaternion.w) < 1) {
      // Fit the rotated model around the original pivot, keeping the
      // directed camera motion. Don't follow the empty box off screen.
      carton.group.position.set(0, 0, 0);
      group.updateMatrixWorld();
      bounds.makeEmpty();
      if (now < 4.48) {
        bounds.expandByObject(carton.group);
        const weight = 1 - glide(now, 3.43, 4.48);
        bounds.min.multiplyScalar(weight);
        bounds.max.multiplyScalar(weight);
      }
      if (parts.group.visible) parts.expandBounds(bounds);
      const { min, max } = bounds;
      extent.x = Math.max(extent.x, -2 * min.x, 2 * max.x);
      extent.y = Math.max(extent.y, -2 * min.y, 2 * max.y);
    }
    carton.group.position.set(0, boxY, 0);
    return extent;
  }

  function dispose() {
    group.removeFromParent();
    stage.remove(parts.group, carton.group);
    carton.group.visible = parts.group.visible = true;
  }

  return { group, seek, dispose };
}
