"use client";

import { motion } from "framer-motion";
import Image from "next/image";

export interface ExperienceItemProps {
	title: string;
	organization: string;
	date: string;
	description: string;
	index: number;
	imageSrc: string | undefined; // Optional image source
}

export function ExperienceItem({
	title,
	organization,
	date,
	description,
	index,
	imageSrc,
}: ExperienceItemProps) {
	// Format date to display in diagonal layout if it contains a hyphen
	const formattedDate = date.includes("-") ? (
		<div className="flex flex-col">
			<div className="text-left mb-1">{date.split("-")[0]?.trim() || ""}</div>
			<div className="text-right">- {date.split("-")[1]?.trim() || ""}</div>
		</div>
	) : (
		date
	);

	return (
		<motion.div
			className="flex"
			initial={{ opacity: 0, y: 50 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: "-100px" }}
			transition={{ duration: 0.5, delay: index * 0.1 }}
		>
			{/* Date on the left side with diagonal layout for ranges */}
			<div className="w-24 md:w-32 pr-4 text-sm font-medium text-muted-foreground pt-4">
				{formattedDate}
			</div>

			{/* Content on the right side */}
			<div className="flex-1 ml-6 py-4">
				<motion.div
					className="bg-card dark:bg-zinc-800/50 rounded-lg p-5 shadow-sm"
					whileHover={{ scale: 1.02 }}
					transition={{ type: "spring", stiffness: 300 }}
				>
					{/* Optional image */}
					{imageSrc && (
						<div className="mb-4">
							<Image
								src={imageSrc}
								alt={`${title} at ${organization}`}
								width={300}
								height={150}
								className="rounded-md object-cover w-full h-auto"
							/>
						</div>
					)}

					<div className="flex flex-wrap items-start justify-between gap-2">
						<h3 className="text-lg font-medium">{title}</h3>
					</div>
					<p className="text-muted-foreground font-medium mt-1">{organization}</p>
					<p className="mt-2 text-muted-foreground">{description}</p>
				</motion.div>
			</div>
		</motion.div>
	);
}
