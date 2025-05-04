"use client";

import { motion } from "framer-motion";

interface PageTitleProps {
	title: string;
}

export function PageTitle({ title }: PageTitleProps) {
	return (
		<motion.h1
			className="text-4xl font-bold mb-8"
			initial={{ opacity: 0, y: 30 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.6 }}
		>
			{title}
		</motion.h1>
	);
}
