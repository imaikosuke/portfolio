"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { motion, useMotionValue, useReducedMotion } from "motion/react";

type MarqueeDirection = "left" | "right";

export type MarqueeProps<T> = {
  items: readonly T[];
  getKey: (item: T) => string | number;
  renderItem: (item: T, args: { copy: "a" | "b" }) => React.ReactNode;
  className?: string;
  trackClassName?: string;
  /**
   * Scrolling speed in px/sec.
   */
  speedPxPerSec?: number;
  direction?: MarqueeDirection;
  pauseOnHover?: boolean;
};

export function Marquee<T>({
  items,
  getKey,
  renderItem,
  className,
  trackClassName,
  speedPxPerSec = 45,
  direction = "left",
  pauseOnHover = true,
}: MarqueeProps<T>) {
  const shouldReduceMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);

  const segmentRef = useRef<HTMLDivElement | null>(null);
  const [segmentWidth, setSegmentWidth] = useState(0);

  const x = useMotionValue(0);

  useEffect(() => {
    const el = segmentRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setSegmentWidth(rect.width);
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items.length]);

  useEffect(() => {
    if (shouldReduceMotion) return;
    if (!segmentWidth) return;

    let raf = 0;
    let last = performance.now();
    const dir = direction === "right" ? 1 : -1;

    // Initialize rightward movement so we have room to scroll in.
    if (direction === "right" && x.get() === 0) x.set(-segmentWidth);

    const loop = (now: number) => {
      const dt = now - last;
      last = now;

      if (!isPaused) {
        const delta = dir * speedPxPerSec * (dt / 1000);
        let next = x.get() + delta;

        if (direction === "left") {
          if (next <= -segmentWidth) next += segmentWidth;
        } else {
          if (next >= 0) next -= segmentWidth;
        }

        x.set(next);
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [direction, isPaused, segmentWidth, shouldReduceMotion, speedPxPerSec, x]);

  if (shouldReduceMotion) {
    return (
      <div className={cn("overflow-x-auto", className)}>
        <div className={cn("flex w-max", trackClassName)}>
          {items.map((item) => (
            <Fragment key={getKey(item)}>
              {renderItem(item, { copy: "a" })}
            </Fragment>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("overflow-hidden", className)}
      onMouseEnter={pauseOnHover ? () => setIsPaused(true) : undefined}
      onMouseLeave={pauseOnHover ? () => setIsPaused(false) : undefined}
      onFocusCapture={pauseOnHover ? () => setIsPaused(true) : undefined}
      onBlurCapture={pauseOnHover ? () => setIsPaused(false) : undefined}
    >
      <motion.div className="flex w-max" style={{ x }}>
        <div ref={segmentRef} className={cn("flex w-max", trackClassName)}>
          {items.map((item) => (
            <Fragment key={`a-${getKey(item)}`}>
              {renderItem(item, { copy: "a" })}
            </Fragment>
          ))}
        </div>
        <div className={cn("flex w-max", trackClassName)}>
          {items.map((item) => (
            <Fragment key={`b-${getKey(item)}`}>
              {renderItem(item, { copy: "b" })}
            </Fragment>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
