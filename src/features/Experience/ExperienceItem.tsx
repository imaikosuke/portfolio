"use client";

import { useRef } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { motion, useInView } from "framer-motion";

export interface ExperienceItemProps {
  date: string;
  description: string;
  imageSrc: string | undefined;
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
  const isEven = index % 2 === 0;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const variants = {
    hidden: {
      opacity: 0,
      x: isEven ? -50 : 50,
    },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut",
      },
    },
  };

  return (
    <motion.div
      ref={ref}
      className="relative flex w-full items-center"
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={variants}
    >
      <div
        className={cn(
          "w-full px-4 lg:w-[48%]",
          isEven ? "lg:ml-auto lg:pl-8" : "lg:mr-auto lg:pr-8",
        )}
      >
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

          <div className="text-muted-foreground mb-3 text-sm font-medium">
            {date}
          </div>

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
