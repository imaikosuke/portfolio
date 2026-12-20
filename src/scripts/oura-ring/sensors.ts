import * as THREE from "three";
import { innerRadius } from "./band";

// The tiny features under the glass share one texture per sensor type.
function sensorFace(type: "receiver" | "emitter") {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Missing 2D canvas context");

  const plate = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: string | CanvasGradient,
  ) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };

  const emitter = type === "emitter";
  plate(0, 0, 256, 256, 0, "#1b1b1d");
  plate(4, 4, 248, 248, 52, emitter ? "#c6ccca" : "#90948e");
  plate(9, 9, 238, 238, 49, emitter ? "#757777" : "#444241");
  plate(17, 17, 222, 222, 38, emitter ? "#d3d3d0" : "#131315");
  if (emitter) {
    for (const { x, w, color } of [
      { x: 32, w: 108, color: "#8cd397" },
      { x: 151, w: 70, color: "#df7654" },
    ]) {
      plate(x, 36, w, 184, 16, color);
      const glow = ctx.createRadialGradient(
        x + w / 2,
        128,
        2,
        x + w / 2,
        128,
        104,
      );
      glow.addColorStop(0, "#fffffe");
      glow.addColorStop(0.55, "#ffffff87");
      glow.addColorStop(1, "#ffffff00");
      plate(x - 15, 10, w + 30, 236, 0, glow);
    }
    plate(55, 99, 60, 60, 5, "#e8fff8");
    for (const y of [85, 138]) {
      plate(169, y, 40, 36, 3, "#ffb197");
      plate(173, y + 3, 32, 30, 2, "#fff6e8");
    }
  } else {
    plate(48, 32, 175, 191, 6, "#070709");
    for (let x = 54; x < 222; x += 12) plate(x, 33, 3, 189, 0, "#2a292a");
    for (const y of [48, 208]) {
      plate(21, y - 12, 23, 24, 4, "#b08d52");
      ctx.strokeStyle = "#e4be72";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(33, y);
      ctx.lineTo(83, y + (y < 128 ? 24 : -24));
      ctx.stroke();
    }
  }

  const glass = ctx.createLinearGradient(0, 0, 200, 256);
  glass.addColorStop(0, "#fcffff93");
  glass.addColorStop(0.14, "#c8e9e512");
  glass.addColorStop(0.64, "#ffffff00");
  glass.addColorStop(0.66, "#ffffff32");
  glass.addColorStop(0.87, "#f5faff16");
  glass.addColorStop(1, "#ffffff93");
  plate(0, 0, 256, 256, 0, glass);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map });
}

function sensorHousing() {
  // The unit square also gives the front face UVs covering the full texture.
  const outline = new THREE.Shape();
  outline.moveTo(0.21, 0);
  outline.lineTo(0.79, 0);
  outline.quadraticCurveTo(1, 0, 1, 0.21);
  outline.lineTo(1, 0.79);
  outline.quadraticCurveTo(1, 1, 0.79, 1);
  outline.lineTo(0.21, 1);
  outline.quadraticCurveTo(0, 1, 0, 0.79);
  outline.lineTo(0, 0.21);
  outline.quadraticCurveTo(0, 0, 0.21, 0);

  const housing = new THREE.ExtrudeGeometry(outline, {
    depth: 0.09,
    bevelThickness: 0.062,
    bevelSize: 0.085,
    bevelSegments: 6,
    curveSegments: 8,
  });
  housing.translate(-0.5, -0.5, -0.09);
  return housing.scale(2.64, 2.74, 2.64);
}

export function addSensors(ring: THREE.Group, silver: THREE.Material) {
  const housing = sensorHousing();
  const diode = sensorFace("receiver");
  const led = sensorFace("emitter");
  function mount(angle: number, face: THREE.Material) {
    const sensor = new THREE.Mesh(housing, [face, silver]);
    sensor.rotation.y = angle;
    sensor.translateZ(-innerRadius + 0.13);
    if (angle < 0) sensor.rotateZ(Math.PI);
    ring.add(sensor);
  }
  mount(0.41, diode);
  mount(0, led);
  mount(-1.01, led);
  mount(-1.42, diode);

  return () => {
    housing.dispose();
    for (const face of [diode, led]) {
      face.map?.dispose();
      face.dispose();
    }
  };
}
