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
				className="absolute left-24 md:left-32 top-0 bottom-0 w-0.5 bg-zinc-300 dark:bg-zinc-700 z-0"
				initial={{ height: 0 }}
				whileInView={{ height: "100%" }}
				viewport={{ once: true }}
				transition={{ duration: 1.5 }}
			/>

			<div className="space-y-12 relative z-10">
				{experiences.map((experience, index) => (
					<div key={`${experience.title}-${index}`} className="relative">
						{/* Circle positioned at the top of the timeline item instead of center */}
						<div className="absolute left-23 md:left-31 top-4 transform -translate-x-[2px] w-4 h-4 bg-white dark:bg-background border-2 border-primary rounded-full z-10"></div>

						<ExperienceItem
							title={experience.title}
							organization={experience.organization}
							date={experience.date}
							description={experience.description}
							index={index}
							imageSrc={experience.imageSrc} // Pass the optional image source
						/>
					</div>
				))}
			</div>
		</div>
	);
}
