import React from "react";

export function SectionDescription({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={`text-muted-foreground mt-2 text-sm ${className ?? ""}`}>
      {children}
    </p>
  );
}

export default SectionDescription;
