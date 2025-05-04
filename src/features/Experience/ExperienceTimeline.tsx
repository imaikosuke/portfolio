"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { getExperiences } from "./experienceData";
import { ExperienceItem } from "./ExperienceItem";

export default function ExperienceTimeline() {
	const t = useTranslations("experience");
	const experiences = getExperiences(t);

	return (
		<div className="relative">
			{/* Vertical timeline line */}
			<motion.div
				className="absolute left-32 md:left-40 top-0 bottom-0 w-1 bg-zinc-300 dark:bg-zinc-700 z-0"
				initial={{ height: 0 }}
				whileInView={{ height: "100%" }}
				viewport={{ once: true }}
				transition={{ duration: 1.5 }}
			/>

			<div className="space-y-12 relative z-10">
				{experiences.map((experience, index) => (
					<div key={`${experience.title}-${index}`} className="relative">
						{/* White circle on the timeline */}
						<div className="absolute left-32 md:left-40 top-[22px] w-4 h-4 bg-white dark:bg-background border-4 border-primary rounded-full z-10 -ml-2"></div>

						<ExperienceItem
							title={experience.title}
							organization={experience.organization}
							date={experience.date}
							type={experience.type}
							description={experience.description}
							index={index}
						/>
					</div>
				))}
			</div>
		</div>
	);
}
