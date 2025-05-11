"use client";

import type { FC } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

interface HeroIconProps {
  alt: string;
  imageUrl: string;
}

const LIGHT_PARTICLES = [
  { height: 5, left: 58, top: 27, width: 4 },
  { height: 7, left: 53, top: 62, width: 5 },
  { height: 4, left: 43, top: 77, width: 4 },
  { height: 7, left: 77, top: 61, width: 7 },
  { height: 5, left: 41, top: 28, width: 4 },
  { height: 6, left: 76, top: 59, width: 5 },
  { height: 7, left: 79, top: 77, width: 6 },
  { height: 5, left: 51, top: 25, width: 7 },
];

export const HeroIcon: FC<HeroIconProps> = ({ alt, imageUrl }) => {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* 背景の光の円 */}
      <motion.div
        animate={{
          opacity: [0.3, 0.5, 0.3],
          scale: [1, 1.1, 1],
        }}
        className="bg-primary/20 absolute h-80 w-80 rounded-full md:h-96 md:w-96"
        transition={{
          duration: 4,
          ease: "easeInOut",
          repeat: Infinity,
        }}
      />

      {/* 光の粒子 */}
      {LIGHT_PARTICLES.map((particle, i) => (
        <motion.div
          animate={{
            opacity: [0.3, 0.8, 0.3],
            scale: [1, 1.5, 1],
          }}
          className="bg-primary/30 absolute rounded-full"
          key={i}
          style={{
            height: `${particle.height}px`,
            left: `${particle.left}%`,
            top: `${particle.top}%`,
            width: `${particle.width}px`,
          }}
          transition={{
            delay: i * 0.2,
            duration: 3 + i * 0.2,
            repeat: Infinity,
          }}
        />
      ))}

      {/* メインアイコン */}
      <motion.div
        animate={{
          rotate: [0, 2, 0],
          y: [0, -10, 0],
        }}
        className="relative z-10 h-72 w-72 md:h-88 md:w-88"
        transition={{
          duration: 4,
          ease: "easeInOut",
          repeat: Infinity,
        }}
      >
        <Image
          alt={alt}
          className="object-contain"
          fill
          priority
          src={imageUrl}
        />
      </motion.div>

      {/* 影 */}
      <motion.div
        animate={{
          opacity: [0.3, 0.5, 0.3],
          scale: [1, 1.2, 1],
        }}
        className="absolute bottom-0 h-1 w-40 rounded-full bg-black/20 blur-md dark:bg-white/20"
        transition={{
          duration: 4,
          ease: "easeInOut",
          repeat: Infinity,
        }}
      />
    </div>
  );
};
