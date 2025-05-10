"use client";

import type { FC } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

interface HeroIconProps {
	imageUrl: string;
	alt: string;
}

const LIGHT_PARTICLES = [
	{ width: 4, height: 5, left: 58, top: 27 },
	{ width: 5, height: 7, left: 53, top: 62 },
	{ width: 4, height: 4, left: 43, top: 77 },
	{ width: 7, height: 7, left: 77, top: 61 },
	{ width: 4, height: 5, left: 41, top: 28 },
	{ width: 5, height: 6, left: 76, top: 59 },
	{ width: 6, height: 7, left: 79, top: 77 },
	{ width: 7, height: 5, left: 51, top: 25 },
];

export const HeroIcon: FC<HeroIconProps> = ({ imageUrl, alt }) => {
	return (
		<div className="relative w-full h-full flex items-center justify-center">
			{/* 背景の光の円 */}
			<motion.div
				className="absolute w-80 h-80 md:w-96 md:h-96 bg-primary/20 rounded-full"
				animate={{
					scale: [1, 1.1, 1],
					opacity: [0.3, 0.5, 0.3],
				}}
				transition={{
					duration: 4,
					repeat: Infinity,
					ease: "easeInOut",
				}}
			/>

			{/* 光の粒子 */}
			{LIGHT_PARTICLES.map((particle, i) => (
				<motion.div
					key={i}
					className="absolute rounded-full bg-primary/30"
					style={{
						width: `${particle.width}px`,
						height: `${particle.height}px`,
						left: `${particle.left}%`,
						top: `${particle.top}%`,
					}}
					animate={{
						scale: [1, 1.5, 1],
						opacity: [0.3, 0.8, 0.3],
					}}
					transition={{
						duration: 3 + i * 0.2,
						repeat: Infinity,
						delay: i * 0.2,
					}}
				/>
			))}

			{/* メインアイコン */}
			<motion.div
				className="relative z-10 w-72 h-72 md:w-88 md:h-88"
				animate={{
					y: [0, -10, 0],
					rotate: [0, 2, 0],
				}}
				transition={{
					duration: 4,
					repeat: Infinity,
					ease: "easeInOut",
				}}
			>
				<Image src={imageUrl} alt={alt} fill className="object-contain" priority />
			</motion.div>

			{/* 影 */}
			<motion.div
				className="absolute bottom-0 w-40 h-1 bg-black/20 dark:bg-white/20 blur-md rounded-full"
				animate={{
					scale: [1, 1.2, 1],
					opacity: [0.3, 0.5, 0.3],
				}}
				transition={{
					duration: 4,
					repeat: Infinity,
					ease: "easeInOut",
				}}
			/>
		</div>
	);
};
