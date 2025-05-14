import React from "react";

import type { Skill } from "./SkillItem";
import SkillItem from "./SkillItem";

const SkillList = () => {
  const coreSkills: Skill[] = [
    {
      name: "TypeScript",
      years: 3,
      icon: "/typescript.svg",
      color: "#3178C6",
    },
    {
      name: "React",
      years: 2,
      icon: "/react.svg",
      color: "#61DAFB",
    },
    {
      name: "Next.js",
      years: 2,
      icon: "/nextjs.svg",
      color: "#000000",
    },
    {
      name: "TailwindCSS",
      years: 2,
      icon: "/tailwindcss.svg",
      color: "#06B6D4",
    },
    {
      name: "Jest",
      years: 1,
      icon: "/jest.svg",
      color: "#C21325",
    },
    {
      name: "React Hook Form",
      years: 1,
      icon: "/react-hook-form.svg",
      color: "#EC5990",
    },
    {
      name: "zod",
      years: 1,
      icon: "/zod.svg",
      color: "#3E67B1",
    },
    {
      name: "Git & GitHub",
      years: 3,
      icon: "/git.svg",
      color: "#F05032",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 md:grid-cols-4">
      {coreSkills.map((skill) => (
        <SkillItem key={skill.name} skill={skill} />
      ))}
    </div>
  );
};

export default SkillList;
