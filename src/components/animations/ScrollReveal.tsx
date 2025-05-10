// src/components/animations/ScrollReveal.tsx
import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface ScrollRevealProps {
	children: ReactNode;
	delay?: number;
	direction?: "up" | "down" | "left" | "right";
}

export function ScrollReveal({
	children,
	delay = 0,
	direction = "up",
}: ScrollRevealProps) {
	const directionVariants = {
		up: { y: 50 },
		down: { y: -50 },
		left: { x: 50 },
		right: { x: -50 },
	};

	return (
		<motion.div
			initial={{
				opacity: 0,
				...directionVariants[direction],
			}}
			whileInView={{
				opacity: 1,
				y: 0,
				x: 0,
			}}
			viewport={{ once: true, margin: "-100px" }}
			transition={{
				duration: 0.6,
				delay,
				ease: "easeOut",
			}}
		>
			{children}
		</motion.div>
	);
}
