import React from "react";

export function H2({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2 className={`text-2xl font-semibold tracking-tight ${className ?? ""}`}>
      {children}
    </h2>
  );
}

export default H2;
