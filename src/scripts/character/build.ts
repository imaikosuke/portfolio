import * as THREE from "three";
import { buildEgg } from "./egg";
import { buildFace } from "./face";
import { group } from "./geometry";
import { buildHair } from "./hair";
import { buildHoodie } from "./hoodie";
import { buildLowerBody } from "./lower-body";
import { createCharacterMaterials } from "./materials";

// One unit is one pixel in the 640-unit-high reference figure.
// +Y is up, +Z faces the viewer, with the origin between the soles.
export function buildCharacter() {
  const materials = createCharacterMaterials();
  const root = new THREE.Group();
  root.name = "Character";
  const body = group(root, "Body");
  buildLowerBody(body, materials);
  const hoodie = buildHoodie(materials);
  body.add(hoodie);

  // Let the whole head pivot at the collar, while retaining the same
  // coordinates for modelling the face, the hair and the egg.
  const head = group(body, "Head");
  head.position.y = 338;
  const skull = group(head, "Skull");
  skull.position.y = -head.position.y;
  const eyes = buildFace(skull, materials);
  buildHair(skull, materials);
  buildEgg(skull, materials);
  return { root, body, hoodie, head, eyes };
}
