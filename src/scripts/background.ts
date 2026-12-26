const reduceMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

export function mountBackground(card: HTMLElement) {
  if (card.dataset.bgReady === "1" || reduceMotion()) return;
  card.dataset.bgReady = "1";

  const pixels = card.querySelector<HTMLCanvasElement>(".bg-pixels");
  const fluid = card.querySelector<HTMLCanvasElement>(".bg-fluid");
  if (!pixels || !fluid) return;

  const px = pixels.getContext("2d");
  const fx = fluid.getContext("2d");
  if (!px || !fx) return;

  const CELL = 6;
  const DOT = 3;
  const LIFE = 480;
  const SPREAD = 160;
  const FOLLOW = 0.08;
  const cells = new Map<number, { x: number; y: number; l: number }>();
  const blobs: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    l: number;
  }[] = [];
  const pulses: { x: number; y: number; t0: number; seed: number }[] = [];

  let width = 0;
  let height = 0;
  let raf = 0;
  let prev = 0;
  let target: { x: number; y: number } | null = null;
  let emitter: { x: number; y: number } | null = null;
  let lastMove = 0;

  const fit = () => {
    // The side panels clip the canvases at the card edge without changing their size.
    const bounds = pixels.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    if (!width || !height) return;

    const dpr = Math.min(2, devicePixelRatio || 1);
    pixels.width = Math.round(width * dpr);
    pixels.height = Math.round(height * dpr);
    fluid.width = Math.round(width * 0.5);
    fluid.height = Math.round(height * 0.5);
    px.setTransform(pixels.width / width, 0, 0, pixels.height / height, 0, 0);
    fx.setTransform(fluid.width / width, 0, 0, fluid.height / height, 0, 0);
  };

  const gauss = () =>
    (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

  const frame = (time: number) => {
    const dt = Math.min(64, time - (prev || time));
    prev = time;

    if (target && emitter) {
      const nx = emitter.x + (target.x - emitter.x) * FOLLOW;
      const ny = emitter.y + (target.y - emitter.y) * FOLLOW;
      const dist = Math.hypot(nx - emitter.x, ny - emitter.y);
      if (dist > 2 && time - lastMove < 90) {
        blobs.push({
          x: nx,
          y: ny,
          vx: (nx - emitter.x) * 0.9,
          vy: (ny - emitter.y) * 0.9,
          r: 90 + Math.min(80, dist * 3.2),
          l: 1,
        });
      }
      emitter = { x: nx, y: ny };
      const count = Math.min(110, Math.round(dist * 5));
      for (let i = 0; i < count; i++) {
        const spread = SPREAD * (Math.random() < 0.55 ? 0.38 : 1);
        const gx = Math.round((emitter.x + gauss() * spread) / CELL);
        const gy = Math.round((emitter.y + gauss() * spread) / CELL);
        const key = gx * 4096 + gy;
        const cell = cells.get(key);
        if (cell) cell.l = Math.min(1, cell.l + 0.3);
        else cells.set(key, { x: gx, y: gy, l: 0.45 + Math.random() * 0.55 });
      }
    }

    drawPixels(dt, time);
    drawBlobs(dt);
    drawPulses(time);

    const moving =
      target &&
      emitter &&
      Math.hypot(target.x - emitter.x, target.y - emitter.y) > 0.5;
    raf =
      cells.size || blobs.length || pulses.length || moving
        ? requestAnimationFrame(frame)
        : 0;
    if (!raf) prev = 0;
  };

  const drawPixels = (dt: number, time: number) => {
    px.clearRect(0, 0, width, height);
    px.fillStyle = "rgb(16,54,99)";
    for (const [key, cell] of cells) {
      cell.l -= dt / LIFE;
      if (cell.l <= 0) {
        cells.delete(key);
        continue;
      }
      px.globalAlpha =
        cell.l *
        0.18 *
        (0.72 + 0.28 * Math.sin(time * 0.011 + cell.x + cell.y));
      px.fillRect(cell.x * CELL, cell.y * CELL, DOT, DOT);
    }
  };

  const drawBlobs = (dt: number) => {
    fx.clearRect(0, 0, width, height);
    for (let i = blobs.length - 1; i >= 0; i--) {
      const blob = blobs[i];
      if (!blob) continue;
      const step = dt / 16.7;
      blob.x += blob.vx * step;
      blob.y += blob.vy * step;
      blob.vx *= 0.93 ** step;
      blob.vy *= 0.93 ** step;
      blob.r += 2 * step;
      blob.l -= dt / 1000;
      if (blob.l <= 0) {
        blobs.splice(i, 1);
        continue;
      }
      const gradient = fx.createRadialGradient(
        blob.x,
        blob.y,
        0,
        blob.x,
        blob.y,
        blob.r,
      );
      gradient.addColorStop(
        0,
        `rgba(236,243,253,${(blob.l * blob.l * 0.2).toFixed(3)})`,
      );
      gradient.addColorStop(1, "rgba(222,233,250,0)");
      fx.fillStyle = gradient;
      fx.beginPath();
      fx.arc(blob.x, blob.y, blob.r, 0, Math.PI * 2);
      fx.fill();
    }
  };

  const drawPulses = (time: number) => {
    px.fillStyle = "rgb(16,54,99)";
    for (let i = pulses.length - 1; i >= 0; i--) {
      const pulse = pulses[i];
      if (!pulse) continue;
      const q = (time - pulse.t0) / 700;
      if (q >= 1) {
        pulses.splice(i, 1);
        continue;
      }
      const radius = 6 + (1 - (1 - q) ** 3) * 90;
      px.globalAlpha = (1 - q) * 0.22;
      const steps = Math.max(10, Math.round((2 * Math.PI * radius) / CELL));
      for (let k = 0; k < steps; k++) {
        const angle = (k / steps) * Math.PI * 2;
        const gx = Math.round((pulse.x + Math.cos(angle) * radius) / CELL);
        const gy = Math.round((pulse.y + Math.sin(angle) * radius) / CELL);
        px.fillRect(gx * CELL, gy * CELL, DOT, DOT);
      }
    }
  };

  const events = new AbortController();
  const { signal } = events;
  document.addEventListener(
    "astro:before-swap",
    () => {
      events.abort();
      cancelAnimationFrame(raf);
    },
    { once: true },
  );
  fit();
  addEventListener("resize", fit, { signal });

  addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      const rect = pixels.getBoundingClientRect();
      target = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (!emitter) emitter = { ...target };
      lastMove = performance.now();
      if (!raf) raf = requestAnimationFrame(frame);
    },
    { passive: true, signal },
  );

  addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType === "touch" || event.button) return;
      const rect = pixels.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      pulses.push({ x, y, t0: performance.now(), seed: Math.random() * 99 });
      blobs.push({ x, y, vx: 0, vy: 0, r: 60, l: 0.8 });
      if (!raf) raf = requestAnimationFrame(frame);
    },
    { signal },
  );
}
