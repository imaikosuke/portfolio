"use client";

import { useRef } from "react";
import { motion, useScroll } from "framer-motion";
import { useTranslations } from "next-intl";

import { getExperiences } from "./experienceData";
import { ExperienceTimelineItem } from "./ExperienceTimelineItem";

export default function ExperienceTimeline() {
  const t = useTranslations("experience");
  const experiences = getExperiences(t);
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.4", "end end"],
  });

  return (
    <div className="relative mx-auto min-h-screen" ref={containerRef}>
      {/* Base timeline line (gray) */}
      <div className="absolute top-0 bottom-0 left-1/2 z-0 hidden w-0.5 -translate-x-1/2 bg-zinc-300 lg:block dark:bg-zinc-700" />

      {/* Progress timeline line (blue) */}
      <motion.div
        className="absolute top-0 left-1/2 z-[1] hidden w-0.5 -translate-x-1/2 bg-blue-500 lg:block"
        style={{
          scaleY: scrollYProgress,
          height: "100%",
          transformOrigin: "top",
        }}
      />

      <div className="relative z-10">
        {experiences.map((experience, index) => (
          <ExperienceTimelineItem
            key={`${experience.title}-${index}`}
            experience={experience}
            index={index}
            totalItems={experiences.length}
            scrollYProgress={scrollYProgress}
          />
        ))}
      </div>
    </div>
  );
}
