import * as THREE from "three";

function matte(color: string, emissive = "#000000") {
  return new THREE.MeshLambertMaterial({ color, emissive });
}

// Use the same fabric and hardware finishes across components.
export function createCharacterMaterials() {
  const skin = matte("#f9d6a8", "#c09564");
  skin.color.multiplyScalar(0.5);
  const cheek = matte("#f8a5a5", "#c78361");
  cheek.color.multiplyScalar(0.42);
  const white = matte("#f7f7f7", "#554433");
  white.color.multiplyScalar(0.78);
  white.vertexColors = true;
  const yolk = new THREE.MeshPhongMaterial({
    color: "#f6b02e",
    specular: "#180e02",
    shininess: 12,
    emissive: "#632200",
    vertexColors: true,
  });
  // A broad studio reflection, evaluated on the actual view-space normal,
  // stays on the lit side of the dome as the turntable rotates.
  yolk.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `vec2 d = normal.xy - vec2(-0.265, 0.72);
       vec2 spot = vec2(dot(d, vec2(0.91, 0.41)), dot(d, vec2(-0.41, 0.91)));
       float glint = 1.0 - smoothstep(0.78, 1.04, length(spot / vec2(0.29, 0.115)));
       outgoingLight = mix(outgoingLight, vec3(1.0, 0.89, 0.62), 0.91 * glint);
       #include <opaque_fragment>`,
    );
  };
  const hair = new THREE.MeshPhongMaterial({
    color: "#292929",
    specular: "#0c0c0d",
    shininess: 12,
    vertexColors: true,
  });
  // A soft grazing highlight keeps the dark silhouette legible even at
  // the unlit temple, while the inward-facing parts stay matte.
  hair.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float rim = pow(1.0 - clamp(normal.z, 0.0, 1.0), 2.6) * smoothstep(-0.6, 0.55, normal.y);
       outgoingLight += vec3(0.018) * rim;
       #include <opaque_fragment>`,
    );
  };
  return {
    skin,
    cheek,
    eye: matte("#101010"),
    hair,
    white,
    yolk,
    jacket: matte("#2a292a"),
    trim: matte("#222122"),
    cord: matte("#38373a"),
    hardware: matte("#59575a"),
    seam: matte("#101011"),
    pants: matte("#282728"),
    shoe: matte("#222223"),
    sole: matte("#ffffff"),
  };
}

export type CharacterMaterials = ReturnType<typeof createCharacterMaterials>;
