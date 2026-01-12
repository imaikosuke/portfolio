"use client";

import { cn } from "@/lib/utils";
import { motion } from "motion/react";

interface HeartPulseLineProps {
  className?: string;
}

export function HeartPulseLine({ className }: HeartPulseLineProps) {
  // SVG path for a realistic heart pulse (ECG)
  // P wave, QRS complex, T wave
  const path =
    "M 0 50 L 140 50 C 145 50 148 42 150 42 C 152 42 155 50 160 50 L 163 55 L 170 5 L 177 95 L 180 50 L 190 50 C 195 50 200 35 210 35 C 220 35 225 50 230 50 L 400 50";

  return (
    <div className={cn("h-full w-full overflow-hidden", className)}>
      <svg
        viewBox="0 0 400 100"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <defs>
          {/* Main fade-out at edges */}
          <linearGradient id="fadeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="15%" stopColor="white" stopOpacity="1" />
            <stop offset="85%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="edgeMask">
            <rect width="400" height="100" fill="url(#fadeGradient)" />
          </mask>

          {/* Moving pulse mask to ensure constant horizontal speed */}
          <linearGradient
            id="pulseMoveGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="white" stopOpacity="1" />
          </linearGradient>
          <mask id="pulseMask">
            <motion.rect
              width="120"
              height="100"
              fill="url(#pulseMoveGradient)"
              initial={{ x: -120 }}
              animate={{ x: 400 }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          </mask>
        </defs>

        {/* Background baseline (static) */}
        <path
          d="M 0 50 L 400 50"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="text-rose-500/10"
          mask="url(#edgeMask)"
        />

        {/* Animated pulse line (static path, revealed by moving mask) */}
        <g mask="url(#edgeMask)">
          {/* Glow effect */}
          <path
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-rose-500/20 blur-[2px]"
            mask="url(#pulseMask)"
          />
          {/* Main line */}
          <path
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-rose-500/60"
            mask="url(#pulseMask)"
          />
        </g>
      </svg>
    </div>
  );
}
