import type { LucideIcon } from "lucide-react";
import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

export function ForwardButton({
  href,
  children = "See more",
  className,
  icon: Icon,
}: {
  href: string;
  children?: React.ReactNode;
  className?: string;
  icon?: LucideIcon;
}) {
  return (
    <Button
      asChild
      variant="ghost"
      size="sm"
      className={cn(
        "group text-muted-foreground hover:text-foreground relative transition-all duration-200",
        "hover:translate-x-1",
        className,
      )}
    >
      <Link href={href} className="flex items-center gap-2">
        {Icon && <Icon className="size-4" />}
        <span>{children}</span>
        <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
      </Link>
    </Button>
  );
}

export default ForwardButton;
