"use client";

import type { MotionValue } from "framer-motion";
import { motion, useTransform } from "framer-motion";

import { type getExperiences } from "./experienceData";
import { ExperienceItem } from "./ExperienceItem";

interface ExperienceTimelineItemProps {
  experience: ReturnType<typeof getExperiences>[number];
  index: number;
  totalItems: number;
  scrollYProgress: MotionValue<number>;
}

export function ExperienceTimelineItem({
  experience,
  index,
  totalItems,
  scrollYProgress,
}: ExperienceTimelineItemProps) {
  const threshold = 1 / totalItems;
  const start = index * threshold;
  const horizontalProgress = useTransform(
    scrollYProgress,
    [start, start + 0.05],
    [0, 1],
  );

  return (
    <div
      className={`relative ${index !== 0 ? "mt-8 lg:-mt-32" : ""}`}
      key={`${experience.title}-${index}`}
    >
      {/* Circle and horizontal line container */}
      <div className="absolute top-1/2 left-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 transform lg:block">
        {/* Circle */}
        <div className="dark:bg-background border-primary relative h-4 w-4 rounded-full border-2 bg-white" />

        {/* Horizontal line */}
        <motion.div
          className="absolute top-1/2 h-0.5 bg-blue-500"
          style={{
            width: "2rem",
            left: index % 2 === 0 ? "100%" : "unset",
            right: index % 2 === 0 ? "unset" : "100%",
            transformOrigin: index % 2 === 0 ? "left" : "right",
            scaleX: horizontalProgress,
          }}
        />
      </div>

      <ExperienceItem
        date={experience.date}
        description={experience.description}
        imageSrc={experience.imageSrc}
        index={index}
        organization={experience.organization}
        title={experience.title}
      />
    </div>
  );
}
