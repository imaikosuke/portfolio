import React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

export type Skill = {
  name: string;
  years: number;
  icon: string;
  color: string;
};

const SkillItem = ({ skill }: { skill: Skill }) => {
  const t = useTranslations("about.skills");

  return (
    <div className="flex items-center space-x-3">
      <div
        className="relative h-6 w-6"
        style={{ filter: `drop-shadow(0 1px 2px ${skill.color}80)` }}
      >
        <Image
          src={skill.icon}
          alt={`${skill.name} icon`}
          width={24}
          height={24}
          className="object-contain"
        />
      </div>

      <span
        className="font-medium text-gray-800 dark:text-gray-200"
        style={{ textShadow: `0 1px 2px ${skill.color}80` }}
      >
        {skill.name}
      </span>

      <span
        className="text-sm text-gray-600 dark:text-gray-400"
        style={{ textShadow: `0 1px 2px ${skill.color}80` }}
      >
        {skill.years}
        {t("experienceYear")}
      </span>
    </div>
  );
};

export default SkillItem;
