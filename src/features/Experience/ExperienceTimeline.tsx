"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

import { getExperiences } from "./experienceData";
import { ExperienceItem } from "./ExperienceItem";

export default function ExperienceTimeline() {
  const t = useTranslations("experience");
  const experiences = getExperiences(t);

  return (
    <div className="relative">
      {/* Vertical timeline line */}
      <motion.div
        className="absolute top-0 bottom-0 left-24 z-0 w-0.5 bg-zinc-300 md:left-32 dark:bg-zinc-700"
        initial={{ height: 0 }}
        transition={{ duration: 1.5 }}
        viewport={{ once: true }}
        whileInView={{ height: "100%" }}
      />

      <div className="relative z-10 space-y-12">
        {experiences.map((experience, index) => (
          <div className="relative" key={`${experience.title}-${index}`}>
            {/* Circle positioned at the top of the timeline item instead of center */}
            <div className="dark:bg-background border-primary absolute top-4 left-23 z-10 h-4 w-4 -translate-x-[2px] transform rounded-full border-2 bg-white md:left-31"></div>

            <ExperienceItem
              date={experience.date}
              description={experience.description}
              imageSrc={experience.imageSrc} // Pass the optional image source
              index={index}
              organization={experience.organization}
              title={experience.title}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
