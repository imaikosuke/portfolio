// src/components/animations/ScrollReveal.tsx
import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface ScrollRevealProps {
  children: ReactNode;
  delay?: number;
  direction?: "down" | "left" | "right" | "up";
}

export function ScrollReveal({
  children,
  delay = 0,
  direction = "up",
}: ScrollRevealProps) {
  const directionVariants = {
    down: { y: -50 },
    left: { x: 50 },
    right: { x: -50 },
    up: { y: 50 },
  };

  return (
    <motion.div
      initial={{
        opacity: 0,
        ...directionVariants[direction],
      }}
      transition={{
        delay,
        duration: 0.6,
        ease: "easeOut",
      }}
      viewport={{ margin: "-100px", once: true }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
      }}
    >
      {children}
    </motion.div>
  );
}
