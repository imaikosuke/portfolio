import type { CartonPrint } from "./carton.ts";

const { CanvasTexture, SRGBColorSpace } = await import("three");
type Pen = CanvasRenderingContext2D;
const ink = "#0b2850";
const cream = "#fff7db";
const gold = "#ffbd19";
const red = "#e32928";

function print(width: number, height: number, paint: (pen: Pen) => void) {
  const sheet = document.createElement("canvas");
  sheet.width = width;
  sheet.height = height;
  const pen = sheet.getContext("2d");
  if (!pen) throw new Error("Cannot print carton");
  const texture = new CanvasTexture(sheet);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  const reprint = () => {
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "source-over";
    pen.shadowColor = "transparent";
    pen.shadowBlur = 0;
    pen.shadowOffsetX = 0;
    pen.shadowOffsetY = 0;
    pen.clearRect(0, 0, width, height);
    paint(pen);
    // Use a repeating, deterministic fibre pattern to break up large ink fields.
    const grain = document.createElement("canvas");
    grain.width = grain.height = 128;
    const brush = grain.getContext("2d");
    if (brush) {
      const pixels = brush.createImageData(128, 128);
      let seed = 41;
      for (let i = 0; i < pixels.data.length; i += 4) {
        seed = Math.imul(1664525, seed) + 1013904223;
        const light = seed < 0 ? 255 : 0;
        pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = light;
        pixels.data[i + 3] = (seed >>> 24) % 14;
      }
      brush.putImageData(pixels, 0, 0);
      const pattern = pen.createPattern(grain, "repeat");
      if (pattern) {
        pen.resetTransform();
        pen.globalCompositeOperation = "soft-light";
        pen.fillStyle = pattern;
        pen.fillRect(0, 0, width, height);
      }
    }
    texture.needsUpdate = true;
  };
  reprint();
  return { texture, reprint };
}

function path(p: Pen, shape: string, color: string) {
  p.fillStyle = color;
  p.fill(new Path2D(shape));
}

function circle(p: Pen, x: number, y: number, r: number, color: string) {
  p.fillStyle = color;
  p.beginPath();
  p.arc(x, y, r, 0, 2 * Math.PI);
  p.fill();
}

function label(
  p: Pen,
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  p.fillStyle = color;
  p.font = "900 " + String(size) + "px Arial, sans-serif";
  p.fillText(text, x, y);
}

// A miniature isometric brick, also used as the maker's mark on the box ends.
function logo(p: Pen, x: number, y: number, scale: number) {
  p.save();
  p.translate(x, y);
  p.scale(scale, scale);
  p.fillStyle = red;
  p.beginPath();
  p.roundRect(0, 0, 302, 96, 14);
  p.fill();
  path(p, "M20 44 62 26 88 37 46 56Z", cream);
  path(p, "M20 48 44 59V80L20 68Z", "#ffcb6b");
  path(p, "M48 59 88 41V62L48 80Z", "white");
  for (const [a, b] of [
    [33, 40],
    [46, 34],
    [59, 28],
    [47, 46],
    [60, 40],
    [73, 34],
  ]) {
    if (a === undefined || b === undefined) continue;
    p.fillStyle = red;
    p.fillRect(a - 5, b - 5, 10, 6);
    p.beginPath();
    p.ellipse(a, b - 5, 5.1, 2.6, 0, 0, 2 * Math.PI);
    p.fillStyle = "white";
    p.fill();
  }
  label(p, "Brick Lab", 103, 64, 39, "white");
  p.restore();
}

function wings(p: Pen, x: number, y: number, scale: number) {
  p.save();
  p.translate(x, y);
  p.scale(scale, scale);
  for (const s of [-1, 1]) {
    p.save();
    p.scale(s, 1);
    path(
      p,
      "M20 -31H140L120 -10H20ZM20 -4H114L96 14H20ZM20 20H90L73 37H20Z",
      gold,
    );
    p.restore();
  }
  circle(p, 0, 0, 59, ink);
  circle(p, 0, 0, 52, cream);
  circle(p, 0, 0, 43, red);
  path(
    p,
    "M0 -37 9 -12 36 -11 15 5 22 30 0 15 -22 30 -15 5 -36 -11 -9 -12Z",
    cream,
  );
  p.restore();
}

function landscape(p: Pen) {
  const sky = p.createLinearGradient(0, 0, 190, 1000);
  sky.addColorStop(0, "#1055b8");
  sky.addColorStop(0.41, "#43baf0");
  sky.addColorStop(0.74, "#ffe9be");
  sky.addColorStop(1, "#ffa16e");
  p.fillStyle = sky;
  p.fillRect(0, 0, 1600, 1000);
  circle(p, 1330, 315, 229, "#ffc345");
  circle(p, 1330, 315, 209, "#ffdf74");
  // Wisps above the cloud banks and sun.
  path(
    p,
    "M940 244 1670 147V170ZM1040 256 1600 202V213ZM0 542 480 497 0 565Z",
    "#fff7e0ce",
  );
  path(
    p,
    "M900 498Q975 455 1120 450Q1150 379 1238 397Q1303 290 1395 334Q1407 278 1510 266Q1558 214 1620 225V578ZM-10 403Q51 366 130 404Q180 326 310 402Q379 376 435 444Q523 433 612 524L0 623Z",
    cream,
  );
  path(
    p,
    "M990 502Q1120 490 1240 442Q1322 320 1412 385Q1433 334 1516 336Q1553 282 1600 305V580ZM0 455Q54 397 132 460Q202 363 302 447Q382 414 417 496L0 589Z",
    "#a6dfef",
  );
  path(
    p,
    "M0 651 142 564 223 597 381 505 615 654 954 596 1108 554 1217 581 1388 465 1452 502 1600 410V1100H0Z",
    "#539bce",
  );
  path(
    p,
    "M232 593 381 505 497 576 390 545 404 573 341 552ZM1217 581 1388 465 1452 502 1600 410V448L1580 480 1584 456 1465 542 1390 489 1406 534 1365 510Z",
    "#ffefd7",
  );
  path(
    p,
    "M0 737 220 620 500 741 886 685 1154 708 1456 588 1600 550V1000H0Z",
    "#256eaa",
  );
  path(
    p,
    "M-10 790Q136 692 289 732Q413 648 535 749Q595 728 702 820L-10 990ZM950 876Q1049 747 1189 765Q1265 702 1375 721Q1425 594 1530 627Q1570 554 1630 560V1000H920Z",
    "#ffebc5",
  );
  path(
    p,
    "M0 870Q107 771 212 824Q341 721 476 809Q657 825 814 928Q992 812 1118 845Q1217 765 1298 795Q1390 664 1533 717Q1552 660 1600 647V1000H0Z",
    "#88c6e2",
  );
  path(
    p,
    "M0 969Q172 866 380 911Q427 867 525 912Q811 901 866 979Q1099 879 1240 909Q1373 756 1537 810Q1564 755 1600 755V1000H0Z",
    "#367db6",
  );
}

function title(p: Pen) {
  p.save();
  p.translate(69, 300);
  p.transform(1, -0.085, -0.14, 1, 0, 0);
  p.lineJoin = "round";
  p.font = "italic 1000 160px Arial, sans-serif";
  p.scale(0.63, 0.93);
  p.lineWidth = 25;
  p.strokeStyle = ink;
  for (const y of [12, 0]) {
    p.strokeText("SKY", 0, y);
    p.strokeText("RACER", 0, y + 140);
  }
  p.fillStyle = cream;
  p.fillText("SKY", 0, 0);
  path(
    p,
    "M389 -97H564L545 -79H379ZM372 -63H528L509 -45H362ZM355 -29H492L473 -11H345Z",
    cream,
  );
  p.fillStyle = gold;
  p.fillText("RACER", 0, 140);
  path(p, "M13 173H551L501 191H13Z", red);
  p.restore();
}

function cover(p: Pen, plane: HTMLCanvasElement, count: number) {
  landscape(p);
  logo(p, 44, 44, 1);
  title(p);
  p.save();
  p.shadowColor = "#09244c66";
  p.shadowBlur = 29;
  p.shadowOffsetY = 22;
  const width = 1138;
  p.drawImage(plane, 414, 134, width, (width * plane.height) / plane.width);
  p.restore();
  wings(p, 1444, 91, 0.8);
  path(p, "M0 813H356L279 1000H0Z", ink);
  path(p, "M366 813H394L317 1000H289Z", gold);
  path(p, "M402 813H423L346 1000H325Z", red);
  label(p, String(count), 42, 927, 114, "white");
  label(p, "P I E C E S", 50, 971, 30, cream);
}

function spine(p: Pen) {
  p.fillStyle = ink;
  p.fillRect(0, 0, 1600, 300);
  logo(p, 60, 84, 1.2);
  wings(p, 1425, 147, 1);
  p.transform(1, 0, -0.2, 1, 0, 0);
  label(p, "SKY", 532, 177, 103, cream);
  label(p, "RACER", 772, 177, 103, gold);
}

function band(p: Pen) {
  p.fillStyle = "#144580";
  p.fillRect(0, 0, 1600, 380);
  wings(p, 800, 151, 1.55);
  for (const x of [0, 1090]) {
    p.fillStyle = cream;
    p.fillRect(x, 138, 510, 6);
    p.fillRect(x, 158, 510, 6);
  }
  p.fillStyle = gold;
  p.fillRect(0, 319, 1600, 14);
  p.fillStyle = red;
  p.fillRect(0, 335, 1600, 45);
}

function end(p: Pen) {
  p.fillStyle = red;
  p.fillRect(0, 0, 1000, 380);
  path(p, "M0 0H615L430 380H0Z", ink);
  path(p, "M645 0H710L525 380H460Z", cream);
  path(p, "M724 0H758L573 380H539Z", gold);
  wings(p, 255, 182, 1.34);
  label(p, "BL", 753, 158, 78, cream);
  label(p, "01", 724, 290, 160, "white");
}

function back(p: Pen, top: HTMLCanvasElement, count: number) {
  p.fillStyle = "#0e427c";
  p.fillRect(0, 0, 1600, 1000);
  p.fillStyle = "#6ba4c857";
  for (let i = 0; i < 1600; i += 40) {
    p.fillRect(i, 0, 1, 1000);
    p.fillRect(0, i, 1600, 1);
  }
  logo(p, 58, 58, 1);
  label(p, "SKY RACER", 55, 260, 70, cream);
  label(p, "BL–01", 60, 327, 44, gold);
  wings(p, 215, 626, 1.06);
  label(p, String(count) + " PIECES", 64, 919, 44, "white");
  p.fillStyle = cream;
  p.fillRect(466, 80, 1060, 3);
  p.fillRect(466, 60, 3, 44);
  p.fillRect(1523, 60, 3, 44);
  p.fillStyle = "#0e427c";
  p.fillRect(873, 40, 246, 80);
  label(p, "44 STUDS", 901, 93, 38, "white");
  p.drawImage(top, 466, 138, 1060, (1060 * top.height) / top.width);
}

function lining(p: Pen) {
  p.translate(1200, 750);
  p.rotate(Math.PI);
  p.fillStyle = "#fff0d2";
  p.fillRect(0, 0, 1200, 750);
  p.strokeStyle = "#bb8861";
  p.lineWidth = 5;
  p.setLineDash([18, 13]);
  p.stroke(
    new Path2D("M-20 515C366 623 571 226 349 241C135 256 347 717 749 320"),
  );
  path(
    p,
    "M720 274 963 195 810 373 791 313 914 224 778 301 771 351Z",
    "#b58053",
  );
}

// The same built model is photographed from two angles. No external images
// or brand artwork are needed to reproduce any of the printed faces.
export function cartonPrint(
  plane: HTMLCanvasElement,
  top: HTMLCanvasElement,
  count: number,
) {
  let coverPhoto = plane;
  let topPhoto = top;
  const coverSheet = print(1600, 1000, (p) => {
    cover(p, coverPhoto, count);
  });
  const undersideSheet = print(1600, 1000, (p) => {
    back(p, topPhoto, count);
  });
  const art: CartonPrint = {
    cover: coverSheet.texture,
    spine: print(1600, 300, spine).texture,
    end: print(1000, 380, end).texture,
    band: print(1600, 380, band).texture,
    underside: undersideSheet.texture,
    lining: print(1200, 750, lining).texture,
  };
  return {
    art,
    refresh(nextPlane: HTMLCanvasElement, nextTop: HTMLCanvasElement) {
      coverPhoto = nextPlane;
      topPhoto = nextTop;
      coverSheet.reprint();
      undersideSheet.reprint();
    },
  };
}
