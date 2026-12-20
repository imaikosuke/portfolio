import * as THREE from "three";

export const innerRadius = 9.21;

export function bandGeometry() {
  // Trace one half of the cross-section from the crown to the finger.
  const profile = new THREE.Path();
  profile.moveTo(10.65, 0);
  profile.bezierCurveTo(10.65, 1.25, 10.6, 2.26, 10.48, 2.59);
  profile.quadraticCurveTo(10.36, 2.96, 10.14, 2.96);
  profile.quadraticCurveTo(10, 2.97, 9.82, 2.96);
  profile.bezierCurveTo(9.42, 2.96, 9.25, 2.74, 9.25, 2.27);
  profile.quadraticCurveTo(innerRadius, 1.14, innerRadius, 0);

  const half = profile.getPoints(12);
  const mirror = half
    .slice(1)
    .reverse()
    .map(({ x, y }) => new THREE.Vector2(x, -y));
  return new THREE.LatheGeometry([...mirror, ...half], 192);
}

// The softboxes stay in world space. Measure the slope of the bevel in
// ring space so that the rim catches light from either side as it spins.
export function polishedSilver() {
  return new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vLocal;
      varying float vSlope;
      void main() {
        vNormal = mat3(modelMatrix) * normal;
        vLocal = position;
        vSlope = normal.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vLocal;
      varying float vSlope;

      float bell(float x) { return exp(-x * x); }

      void main() {
        vec3 n = normalize(vNormal);
        float radius = length(vLocal.xz);
        float slope = vSlope;
        float x = dot(n, vec3(1., .66, -.38)) - .76 * slope;
        float edge = abs(x - .03);
        float key = .28 + .65 * bell((x + .28) / .94) + .21 * slope;
        float shell = key * (1. - smoothstep(.52, .87, edge));
        shell += (.55 + .4 * smoothstep(1., 1.32, edge)) * smoothstep(.87, 1., edge);
        shell *= 1. - smoothstep(.11, .42, abs(slope - .065));

        // A narrower light is reflected back from the opposite inner wall.
        float wall = abs(x - .068) + .011 * vLocal.y * vLocal.y - .024 * x * vLocal.y;
        float lining = .81 - .26 * x * x;
        lining -= .39 * bell((wall - .68) / .066);
        lining *= 1. - smoothstep(.04, .25, abs(slope));

        float face = mix(lining, shell, smoothstep(9.6, 10.2, radius));
        float rim = .64 + .39 * bell((abs(slope) - .76) / .14)
                        - .31 * smoothstep(.92, 1., n.z);
        rim *= .48 + .52 * bell((vLocal.x + 2.) / 10.);
        float light = mix(face, rim, smoothstep(.41, .67, abs(slope)));
        light *= smoothstep(.0, .22, n.z);

        // Filter the two machined seams even when thinner than a pixel.
        float seam = min(abs(radius - 9.84), abs(radius - 10.15));
        float width = max(.025, .65 * fwidth(radius));
        light *= 1. - (.02 / width) * bell(seam / width);
        gl_FragColor = vec4(vec3(.024, .020, .026) + light, 1.);
      }
    `,
  });
}
