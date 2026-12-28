import type { Scene } from "three";
import { faces, type Axis, type Face } from "../../data/cube.ts";

const {
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Quaternion,
  Shape,
  Vector3,
} = await import("three");
const { RoundedBoxGeometry } =
  await import("three/addons/geometries/RoundedBoxGeometry.js");
const { mergeGeometries } =
  await import("three/addons/utils/BufferGeometryUtils.js");

export interface Slice {
  axis: Axis;
  layer: number;
}

export interface Move extends Slice {
  direction: 1 | -1;
}

export function inverse(move: Move): Move {
  return { ...move, direction: move.direction === 1 ? -1 : 1 };
}

// Clockwise seen from outside is negative around the outward normal.
export function faceMove({ axis, layer }: Face, reverse: boolean): Move {
  const move = { axis, layer, direction: layer };
  return reverse ? move : inverse(move);
}

export function scramble() {
  const moves: Move[] = [];
  while (moves.length < 20) {
    const previous = moves.at(-1)?.axis;
    const choices = faces.filter((face) => face.axis !== previous);
    const face = choices[Math.floor(Math.random() * choices.length)];
    if (!face) throw new Error("Missing scramble face");
    moves.push(faceMove(face, Math.random() < 0.5));
  }
  return moves;
}

function sticker() {
  const shape = new Shape();
  const edge = 0.394;
  const flat = 0.32;
  shape.moveTo(-flat, -edge);
  shape.lineTo(flat, -edge);
  shape.quadraticCurveTo(edge, -edge, edge, -flat);
  shape.lineTo(edge, flat);
  shape.quadraticCurveTo(edge, edge, flat, edge);
  shape.lineTo(-flat, edge);
  shape.quadraticCurveTo(-edge, edge, -edge, flat);
  shape.lineTo(-edge, -flat);
  shape.quadraticCurveTo(-edge, -edge, -flat, -edge);
  return new ExtrudeGeometry(shape, {
    depth: 0.01,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 3,
    curveSegments: 5,
  }).translate(0, 0, 0.46);
}

function createPieces(scene: Scene) {
  const body = new RoundedBoxGeometry(0.92, 0.92, 0.92, 3, 0.079);
  const plastic = new MeshStandardMaterial({
    color: 0x090a0c,
    roughness: 0.4,
  });
  const tile = sticker();
  const sides = faces.map(({ axis, layer, color }) => {
    const normal = new Vector3();
    normal[axis] = layer;
    const rotation = new Quaternion().setFromUnitVectors(
      new Vector3(0, 0, 1),
      normal,
    );
    return {
      axis,
      layer,
      geometry: tile.clone().applyQuaternion(rotation),
      material: new MeshPhysicalMaterial({
        color,
        roughness: 0.21,
        clearcoat: 0.72,
        clearcoatRoughness: 0.19,
      }),
    };
  });

  const pieces = Array.from({ length: 27 }, (_, i) => {
    const home = new Vector3(
      (i % 3) - 1,
      (Math.floor(i / 3) % 3) - 1,
      Math.floor(i / 9) - 1,
    );
    const exterior = sides.filter(({ axis, layer }) => home[axis] === layer);
    const mesh = new Mesh(
      mergeGeometries([body, ...exterior.map((side) => side.geometry)], true),
      [plastic, ...exterior.map((side) => side.material)],
    );
    mesh.position.copy(home);
    scene.add(mesh);
    return mesh;
  });

  return {
    pieces,
    dispose: () => {
      for (const mesh of pieces) mesh.geometry.dispose();
      for (const side of sides) side.material.dispose();
      plastic.dispose();
    },
  };
}

export function createCube(scene: Scene) {
  const { pieces, dispose } = createPieces(scene);

  function begin({ axis, layer }: Slice) {
    const slice = pieces.filter((mesh) => mesh.position[axis] === layer);
    if (slice.length !== 9 || slice.some((mesh) => mesh.parent !== scene))
      throw new Error("Invalid cube layer");

    const pivot = new Group();
    const unit = new Vector3();
    unit[axis] = 1;
    scene.add(pivot);
    pivot.add(...slice);

    function rotate(turns: number) {
      pivot.quaternion.setFromAxisAngle(unit, (turns * Math.PI) / 2);
    }

    function finish(turns: Move["direction"] | 0) {
      rotate(turns);
      pivot.updateMatrixWorld(true);
      for (const mesh of slice) {
        // The scene is fixed. At a quarter turn both its rotation basis and
        // its translation are integral, so snap all of them before decomposing.
        mesh.matrix.copy(mesh.matrixWorld);
        mesh.matrix.elements.forEach((value, index, elements) => {
          elements[index] = Math.round(value) || 0;
        });
        mesh.matrix.decompose(mesh.position, mesh.quaternion, mesh.scale);
        scene.add(mesh);
      }
      pivot.removeFromParent();
    }

    return { rotate, finish };
  }

  return { begin, dispose };
}
