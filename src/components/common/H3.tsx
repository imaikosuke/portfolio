import React from "react";

export function H3({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h3 className={`text-lg font-semibold tracking-tight ${className ?? ""}`}>
      {children}
    </h3>
  );
}

export default H3;
