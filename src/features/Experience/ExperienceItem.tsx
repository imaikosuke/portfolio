"use client";

import Image from "next/image";
import { motion } from "framer-motion";

export interface ExperienceItemProps {
  date: string;
  description: string;
  imageSrc: string | undefined; // Optional image source
  index: number;
  organization: string;
  title: string;
}

export function ExperienceItem({
  date,
  description,
  imageSrc,
  index,
  organization,
  title,
}: ExperienceItemProps) {
  // Format date to display in diagonal layout if it contains a hyphen
  const formattedDate = date.includes("-") ? (
    <div className="flex flex-col">
      <div className="mb-1 text-left">{date.split("-")[0]?.trim() ?? ""}</div>
      <div className="text-right">- {date.split("-")[1]?.trim() ?? ""}</div>
    </div>
  ) : (
    date
  );

  return (
    <motion.div
      className="flex"
      initial={{ opacity: 0, y: 50 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      viewport={{ margin: "-100px", once: true }}
      whileInView={{ opacity: 1, y: 0 }}
    >
      {/* Date on the left side with diagonal layout for ranges */}
      <div className="text-muted-foreground w-24 pt-4 pr-4 text-sm font-medium md:w-32">
        {formattedDate}
      </div>

      {/* Content on the right side */}
      <div className="ml-6 flex-1 py-4">
        <motion.div
          className="bg-card rounded-lg p-5 shadow-sm dark:bg-zinc-800/50"
          transition={{ stiffness: 300, type: "spring" }}
          whileHover={{ scale: 1.02 }}
        >
          {/* Optional image */}
          {imageSrc && (
            <div className="mb-4">
              <Image
                alt={`${title} at ${organization}`}
                className="h-auto w-full rounded-md object-cover"
                height={150}
                src={imageSrc}
                width={300}
              />
            </div>
          )}

          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-lg font-medium">{title}</h3>
          </div>
          <p className="text-muted-foreground mt-1 font-medium">
            {organization}
          </p>
          <p className="text-muted-foreground mt-2">{description}</p>
        </motion.div>
      </div>
    </motion.div>
  );
}
