"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";

export function BackButton({
  href,
  children = "Back",
  className,
}: {
  href: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const router = useRouter();

  const handleClick = () => {
    if (href) {
      router.push(href);
    } else {
      router.back();
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleClick}
      className={cn(
        "group text-muted-foreground hover:text-foreground inline-flex cursor-pointer items-center gap-2 transition-all duration-200",
        "hover:-translate-x-1",
        className,
      )}
      aria-label="Go back"
    >
      <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-1" />
      <span>{children}</span>
    </Button>
  );
}

export default BackButton;
