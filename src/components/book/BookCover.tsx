import Image from "next/image";
import React from "react";

type BookCoverProps = {
  src: string;
  title?: string;
  sizeClasses?: string;
  className?: string;
  imgClassName?: string;
};

export function BookCover({
  src,
  title,
  sizeClasses = "h-28 w-20 sm:h-32 sm:w-24",
  className = "",
  imgClassName = "",
}: BookCoverProps) {
  return (
    <div
      className={`bg-muted relative overflow-hidden rounded-md border shadow-sm ${sizeClasses} ${className}`}
    >
      <Image
        src={src}
        alt={title ?? "book cover"}
        fill
        sizes="96px"
        className={`object-contain filter transition duration-150 ${imgClassName}`}
      />
    </div>
  );
}


