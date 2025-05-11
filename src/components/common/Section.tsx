import React from "react";

interface SectionProps {
  children: React.ReactNode;
  title?: string;
}

export const Section: React.FC<SectionProps> = ({ children, title }) => (
  <div className="mb-12">
    {title && (
      <h2 className="mb-4 border-b border-zinc-300 pb-2 text-2xl font-bold dark:border-zinc-700">
        {title}
      </h2>
    )}
    <div className="space-y-4">{children}</div>
  </div>
);

export default Section;
