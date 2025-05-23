"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

interface Particle {
  size: number;
  speedX: number;
  speedY: number;
  x: number;
  y: number;
}

const BASE_COUNT = 80;
const CONNECTION_DISTANCE = 150;
const CONNECTION_DISTANCE_SQ = CONNECTION_DISTANCE * CONNECTION_DISTANCE;
const MOUSE_RADIUS = 150;
const MOUSE_RADIUS_SQ = MOUSE_RADIUS * MOUSE_RADIUS;
const TARGET_FPS = 30;
const FRAME_INTERVAL = 1000 / TARGET_FPS;
const SPEED_MULTIPLIER = 1.5;
const MAX_FRAME_SKIP = 3;

// Only check connections in these relative cell offsets to avoid duplicate draws
const NEIGHBOR_OFFSETS: [number, number][] = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
];

export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<null | number>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef<null | { x: number; y: number }>(null);
  const { theme } = useTheme();
  const circlePathRef = useRef<null | Path2D>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTime = 0;

    // Initialize particle array and path once on setup / resize
    const initCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const count = Math.min(Math.floor(canvas.width / 20), BASE_COUNT);
      const particles: Particle[] = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          size: Math.random() * 2 + 0.5,
          speedX: (Math.random() * 0.5 - 0.25) * SPEED_MULTIPLIER,
          speedY: (Math.random() * 0.5 - 0.25) * SPEED_MULTIPLIER,
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
        });
      }
      particlesRef.current = particles;

      // Pre-cache a single Path2D circle
      const path = new Path2D();
      path.arc(0, 0, 2.5, 0, Math.PI * 2);
      circlePathRef.current = path;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const handleResize = initCanvas;

    const animate = (time: number) => {
      animationRef.current = requestAnimationFrame(animate);
      const delta = time - lastTime;

      // フレームスキップの処理
      if (delta < FRAME_INTERVAL) return;
      const frameSkip = Math.min(
        Math.floor(delta / FRAME_INTERVAL),
        MAX_FRAME_SKIP,
      );
      lastTime = time - (delta % FRAME_INTERVAL);

      const width = canvas.width;
      const height = canvas.height;
      const particles = particlesRef.current;

      // Clear frame
      ctx.clearRect(0, 0, width, height);

      // Build spatial grid once per frame
      const grid = new Map<
        string,
        { bucket: Particle[]; x: number; y: number }
      >();
      const gridSize = CONNECTION_DISTANCE;
      for (const p of particles) {
        const gx = Math.floor(p.x / gridSize);
        const gy = Math.floor(p.y / gridSize);
        const key = `${gx},${gy}`;
        const cell = grid.get(key);
        if (cell) {
          cell.bucket.push(p);
        } else {
          grid.set(key, { bucket: [p], x: gx, y: gy });
        }
      }

      // Determine draw color based on theme
      const isDark = theme === "dark";
      const col = isDark ? 230 : 150;
      ctx.fillStyle = `rgba(${col},${col},${col},0.3)`;
      ctx.lineWidth = 1;

      // Update positions and draw particles
      for (const p of particles) {
        const m = mouseRef.current;
        if (m) {
          const dx = p.x - m.x;
          const dy = p.y - m.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < MOUSE_RADIUS_SQ) {
            const dist = Math.sqrt(distSq);
            const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
            p.x += (dx / dist) * force * 2;
            p.y += (dy / dist) * force * 2;
          }
        }

        // Move with wrapping and apply frame skip
        p.x = (p.x + p.speedX * frameSkip + width) % width;
        p.y = (p.y + p.speedY * frameSkip + height) % height;

        // Draw particle using cached Path2D
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.fill(circlePathRef.current!);
        ctx.restore();
      }

      // Draw connections only once per pair
      for (const cell of grid.values()) {
        const { bucket, x: cx, y: cy } = cell;
        for (const [ox, oy] of NEIGHBOR_OFFSETS) {
          const neighbor = grid.get(`${cx + ox},${cy + oy}`);
          if (!neighbor) continue;
          for (const p1 of bucket) {
            for (const p2 of neighbor.bucket) {
              if (p1 === p2) continue;
              const dx = p1.x - p2.x;
              const dy = p1.y - p2.y;
              const dsq = dx * dx + dy * dy;
              if (dsq < CONNECTION_DISTANCE_SQ) {
                const alpha = 1 - dsq / CONNECTION_DISTANCE_SQ;
                ctx.strokeStyle = `rgba(${col},${col},${col},${alpha})`;
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
              }
            }
          }
        }
      }
    };

    // Initialize and start
    initCanvas();
    window.addEventListener("resize", handleResize);
    globalThis.addEventListener("mousemove", handleMouseMove);
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current !== null)
        cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", handleResize);
      globalThis.removeEventListener("mousemove", handleMouseMove);
    };
  }, [theme]);

  return (
    <canvas
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0"
      ref={canvasRef}
    />
  );
}
