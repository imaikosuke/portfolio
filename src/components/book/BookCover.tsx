import React from "react";
import Image from "next/image";

type BookCoverProps = {
  src: string;
  title?: string;
  sizeClasses?: string;
  backgroundClassName?: string;
  className?: string;
  imgClassName?: string;
  fit?: "contain" | "cover";
};

export function BookCover({
  src,
  title,
  sizeClasses = "h-28 w-20 sm:h-32 sm:w-24",
  backgroundClassName = "bg-muted",
  className = "",
  imgClassName = "",
  fit = "contain",
}: BookCoverProps) {
  const objectFitClass = fit === "cover" ? "object-cover" : "object-contain";
  const isDataUrl = src.startsWith("data:");
  return (
    <div
      className={`${backgroundClassName} relative overflow-hidden rounded-md border shadow-sm ${sizeClasses} ${className}`}
    >
      <Image
        src={src}
        alt={title ?? "book cover"}
        fill
        sizes="96px"
        // Data URLs don't benefit from Next's optimization pipeline; avoid extra work.
        unoptimized={isDataUrl}
        className={`${objectFitClass} filter transition duration-150 ${imgClassName}`}
      />
    </div>
  );
}
