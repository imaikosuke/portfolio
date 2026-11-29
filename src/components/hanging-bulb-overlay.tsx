"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type Point = {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  return reduced;
}

function buildSmoothQuadraticPath(points: Array<{ x: number; y: number }>) {
  if (points.length < 2) return "";
  if (points.length === 2) {
    const a = points[0]!;
    const b = points[1]!;
    return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} L ${b.x.toFixed(2)} ${b.y.toFixed(
      2,
    )}`;
  }

  const p0 = points[0]!;
  let d = `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)}`;

  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i]!;
    const next = points[i + 1]!;
    const midX = (p.x + next.x) / 2;
    const midY = (p.y + next.y) / 2;
    d += ` Q ${p.x.toFixed(2)} ${p.y.toFixed(2)} ${midX.toFixed(2)} ${midY.toFixed(
      2,
    )}`;
  }

  const last = points[points.length - 1]!;
  d += ` T ${last.x.toFixed(2)} ${last.y.toFixed(2)}`;
  return d;
}

function renderBulbSvg(powered: boolean) {
  // Local coords: origin (0,0) is where the rope meets the socket.
  // +Y is down.
  return (
    <g>
      {/* Socket */}
      <g opacity={0.9}>
        <path
          d="M -10 0 L 10 0 L 14 10 L -14 10 Z"
          fill="currentColor"
          opacity={0.25}
        />
        <path
          d="M -12 10 L 12 10 L 10 28 L -10 28 Z"
          fill="currentColor"
          opacity={0.5}
        />
        <path
          d="M -11 14 L 11 14"
          stroke="currentColor"
          strokeOpacity={0.25}
          strokeWidth={2}
          strokeLinecap="round"
        />
        <path
          d="M -11 19 L 11 19"
          stroke="currentColor"
          strokeOpacity={0.22}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </g>

      {/* Bulb glass */}
      <g filter={powered ? "url(#bulbGlow)" : undefined}>
        <path
          d="M 0 30
             C 18 30 28 44 28 60
             C 28 80 14 94 0 98
             C -14 94 -28 80 -28 60
             C -28 44 -18 30 0 30 Z"
          fill={powered ? "rgb(255 210 110 / 0.22)" : "rgb(255 210 110 / 0.06)"}
          stroke="currentColor"
          strokeOpacity={powered ? 0.28 : 0.18}
          strokeWidth={2}
        />
        {powered ? (
          <circle cx={0} cy={68} r={18} fill="rgb(255 235 190 / 0.25)" />
        ) : null}
        <path
          d="M -10 45 C -18 56 -18 70 -8 82"
          stroke={
            powered ? "rgb(255 240 200 / 0.35)" : "rgb(255 240 200 / 0.12)"
          }
          strokeWidth={3}
          strokeLinecap="round"
        />
      </g>

      {/* Filament hint */}
      <path
        d="M -8 62 C -3 56 3 56 8 62"
        stroke={powered ? "rgb(255 220 140 / 0.65)" : "rgb(255 220 140 / 0.18)"}
        strokeWidth={2.5}
        strokeLinecap="round"
        fill="none"
        opacity={powered ? 1 : 0.6}
      />

      {/* Small cap */}
      <path
        d="M -14 28 L 14 28 L 12 34 L -12 34 Z"
        fill="currentColor"
        opacity={0.35}
      />
    </g>
  );
}

export function HangingBulbOverlay({
  className,
  anchor = { x: 100, y: 0 },
  ropeLength = 240,
  powered = true,
}: {
  className?: string;
  anchor?: { x: number; y: number };
  ropeLength?: number;
  powered?: boolean;
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [draggingUi, setDraggingUi] = React.useState(false);

  const ropePathRef = React.useRef<SVGPathElement | null>(null);
  const bulbOuterRef = React.useRef<SVGGElement | null>(null);
  const bulbInnerRef = React.useRef<SVGGElement | null>(null);
  const hitRef = React.useRef<SVGCircleElement | null>(null);

  const rafRef = React.useRef<number | null>(null);
  const pointerIdRef = React.useRef<number | null>(null);
  const draggingRef = React.useRef(false);
  const dragOffsetRef = React.useRef({ x: 0, y: 0 });
  const targetRef = React.useRef({ x: anchor.x, y: anchor.y + ropeLength });

  const viewportRef = React.useRef({ w: 0, h: 0 });
  const [, forceResizeTick] = React.useState(0);

  const pointsRef = React.useRef<Point[]>([]);
  const cfgRef = React.useRef({
    segments: 12,
    iterations: 6,
    gravity: 0.6,
    friction: 0.985,
  });

  React.useEffect(() => {
    const updateSize = () => {
      viewportRef.current = { w: window.innerWidth, h: window.innerHeight };
      forceResizeTick((x) => x + 1);
    };
    updateSize();
    window.addEventListener("resize", updateSize, { passive: true });
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  React.useEffect(() => {
    const segments = prefersReducedMotion ? 8 : 12;
    cfgRef.current.segments = segments;
    cfgRef.current.iterations = prefersReducedMotion ? 2 : 6;
    cfgRef.current.gravity = prefersReducedMotion ? 0.25 : 0.6;
    cfgRef.current.friction = prefersReducedMotion ? 0.992 : 0.985;

    const startX = anchor.x;
    const startY = anchor.y;

    // 電球の初期位置
    const bulbInitialX = anchor.x - 100;
    const bulbInitialY = anchor.y + 170;

    const pts: Point[] = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const x = startX + (bulbInitialX - startX) * t;
      const y = startY + (bulbInitialY - startY) * t;
      pts.push({ x, y, oldX: x, oldY: y });
    }

    pointsRef.current = pts;
    targetRef.current = { x: startX, y: startY + ropeLength };
  }, [anchor.x, anchor.y, prefersReducedMotion, ropeLength]);

  React.useEffect(() => {
    const step = () => {
      const pts = pointsRef.current;
      const cfg = cfgRef.current;
      if (pts.length < 2) {
        rafRef.current = requestAnimationFrame(step);
        return;
      }

      const segLen = ropeLength / cfg.segments;

      // Integrate (Verlet)
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i]!;
        const vx = (p.x - p.oldX) * cfg.friction;
        const vy = (p.y - p.oldY) * cfg.friction;
        p.oldX = p.x;
        p.oldY = p.y;
        p.x += vx;
        p.y += vy + cfg.gravity;
      }

      // Constraints
      const iterations = cfg.iterations;
      for (let k = 0; k < iterations; k++) {
        // anchor fixed
        pts[0]!.x = anchor.x;
        pts[0]!.y = anchor.y;

        // end pinned while dragging
        if (draggingRef.current) {
          const t = targetRef.current;
          const end = pts[pts.length - 1]!;
          end.x = t.x;
          end.y = t.y;
        }

        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i]!;
          const b = pts[i + 1]!;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.max(0.0001, Math.hypot(dx, dy));
          const diff = (dist - segLen) / dist;

          // Split correction; keep anchor fixed
          const ax = dx * 0.5 * diff;
          const ay = dy * 0.5 * diff;

          if (i !== 0) {
            a.x += ax;
            a.y += ay;
          }
          b.x -= ax;
          b.y -= ay;
        }
      }

      // Keep the rope inside viewport a bit (avoid disappearing offscreen)
      const { w, h } = viewportRef.current;
      if (w > 0 && h > 0) {
        for (let i = 1; i < pts.length; i++) {
          const p = pts[i]!;
          p.x = clamp(p.x, -40, w + 40);
          p.y = clamp(p.y, -40, h + 40);
        }
      }

      // DOM updates via refs
      const ropePath = ropePathRef.current;
      if (ropePath) {
        ropePath.setAttribute("d", buildSmoothQuadraticPath(pts));
      }

      const end = pts[pts.length - 1]!;
      const preEnd = pts[pts.length - 2] ?? end;
      const angleRad = Math.atan2(end.y - preEnd.y, end.x - preEnd.x);
      // Bulb local +Y is "down". Align it to the rope direction vector.
      // If rope points straight down (dx=0, dy>0), rotation should be 0deg.
      const angleDeg = (angleRad * 180) / Math.PI - 90;

      const bulbOuter = bulbOuterRef.current;
      if (bulbOuter) {
        bulbOuter.setAttribute("transform", `translate(${end.x} ${end.y})`);
        bulbOuter.setAttribute("data-angle", `${angleDeg}`);
        const inner = bulbInnerRef.current;
        const bulbScale = w >= 768 ? 1.25 : 1;
        if (inner)
          inner.setAttribute(
            "transform",
            `rotate(${angleDeg}) scale(${bulbScale})`,
          );
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [anchor.x, anchor.y, ropeLength]);

  const onPointerDown = React.useCallback((e: React.PointerEvent) => {
    // Only start dragging on primary button / touch.
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const pts = pointsRef.current;
    if (pts.length < 2) return;
    draggingRef.current = true;
    setDraggingUi(true);
    pointerIdRef.current = e.pointerId;

    const end = pts[pts.length - 1]!;
    dragOffsetRef.current = { x: end.x - e.clientX, y: end.y - e.clientY };
    targetRef.current = {
      x: e.clientX + dragOffsetRef.current.x,
      y: e.clientY + dragOffsetRef.current.y,
    };

    hitRef.current?.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  }, []);

  const onPointerMove = React.useCallback((e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    if (pointerIdRef.current !== e.pointerId) return;
    const off = dragOffsetRef.current;
    targetRef.current = { x: e.clientX + off.x, y: e.clientY + off.y };
  }, []);

  const endDrag = React.useCallback((e?: React.PointerEvent) => {
    if (e && pointerIdRef.current !== e.pointerId) return;
    draggingRef.current = false;
    setDraggingUi(false);
    if (e) {
      try {
        hitRef.current?.releasePointerCapture?.(e.pointerId);
      } catch {
        // no-op
      }
    }
    pointerIdRef.current = null;
  }, []);

  const { w, h } = viewportRef.current;

  return (
    <div className={cn("pointer-events-none fixed inset-0 z-40", className)}>
      <svg
        aria-hidden
        width="100%"
        height="100%"
        viewBox={`0 0 ${Math.max(1, w)} ${Math.max(1, h)}`}
        className="text-foreground"
      >
        <defs>
          <filter id="bulbGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 0.6 0 0  0 0 0 0.45 0"
              result="warm"
            />
            <feMerge>
              <feMergeNode in="warm" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Rope */}
        <path
          ref={ropePathRef}
          d={`M ${anchor.x} ${anchor.y} L ${anchor.x} ${anchor.y + ropeLength}`}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.3}
          strokeWidth={2}
          strokeLinecap="round"
        />

        {/* Bulb group positioned at rope end */}
        <g
          ref={bulbOuterRef}
          transform={`translate(${anchor.x} ${anchor.y + ropeLength})`}
        >
          <g ref={bulbInnerRef} data-inner="1">
            {/* Grab hit area */}
            <circle
              ref={hitRef}
              className="pointer-events-auto"
              cx={0}
              cy={58}
              r={38}
              fill="transparent"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onLostPointerCapture={() => endDrag()}
              style={{
                cursor: draggingUi ? "grabbing" : "grab",
                touchAction: "none",
              }}
            />
            {renderBulbSvg(powered)}
          </g>
        </g>
      </svg>
    </div>
  );
}
