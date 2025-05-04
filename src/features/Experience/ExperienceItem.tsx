"use client";

import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

export type ExperienceType = "education" | "work" | "hackathon" | "talk" | "internship";

export interface ExperienceItemProps {
	title: string;
	organization: string;
	date: string;
	type: ExperienceType;
	description: string;
	index: number; // Add index for staggered animations
}

export function ExperienceItem({
	title,
	organization,
	date,
	type,
	description,
	index,
}: ExperienceItemProps) {
	const typeColor = {
		education: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
		work: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
		hackathon: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
		talk: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300",
		internship: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300",
	}[type];

	return (
		<motion.div
			className="flex items-start"
			initial={{ opacity: 0, y: 50 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: "-100px" }}
			transition={{ duration: 0.5, delay: index * 0.1 }}
		>
			{/* Date on the left side */}
			<div className="w-32 md:w-40 text-right pr-6 text-sm font-medium text-muted-foreground whitespace-nowrap self-center">
				{date}
			</div>

			{/* Timeline marker (circle) is positioned outside this component, in the Timeline */}

			{/* Content on the right side */}
			<div className="flex-1 ml-6">
				<motion.div
					className="bg-card dark:bg-zinc-800/50 rounded-lg p-5 shadow-sm"
					whileHover={{ scale: 1.02 }}
					transition={{ type: "spring", stiffness: 300 }}
				>
					<div className="flex flex-wrap items-start justify-between gap-2">
						<h3 className="text-lg font-medium">{title}</h3>
						<Badge variant="secondary" className={typeColor}>
							{type}
						</Badge>
					</div>
					<p className="text-muted-foreground font-medium mt-1">{organization}</p>
					{description && <p className="mt-2 text-muted-foreground">{description}</p>}
				</motion.div>
			</div>
		</motion.div>
	);
}
