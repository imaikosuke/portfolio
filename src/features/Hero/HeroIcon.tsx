"use client";

import type { FC } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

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
		<div className="relative w-full h-full flex items-center justify-center">
			{/* 背景の光の円 */}
			<motion.div
				animate={{
					opacity: [0.3, 0.5, 0.3],
					scale: [1, 1.1, 1],
				}}
				className="absolute w-80 h-80 md:w-96 md:h-96 bg-primary/20 rounded-full"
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
					className="absolute rounded-full bg-primary/30"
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
				className="relative z-10 w-72 h-72 md:w-88 md:h-88"
				transition={{
					duration: 4,
					ease: "easeInOut",
					repeat: Infinity,
				}}
			>
				<Image alt={alt} className="object-contain" fill priority src={imageUrl} />
			</motion.div>

			{/* 影 */}
			<motion.div
				animate={{
					opacity: [0.3, 0.5, 0.3],
					scale: [1, 1.2, 1],
				}}
				className="absolute bottom-0 w-40 h-1 bg-black/20 dark:bg-white/20 blur-md rounded-full"
				transition={{
					duration: 4,
					ease: "easeInOut",
					repeat: Infinity,
				}}
			/>
		</div>
	);
};
