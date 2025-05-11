// src/features/Navigation/NavigationItem.tsx
"use client";

import type { LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { Link } from "@/i18n/navigation";

interface NavigationItemProps {
  href: string;
  icon: LucideIcon;
  label: string;
}

export function NavigationItem({
  href,
  icon: Icon,
  label,
}: NavigationItemProps) {
  const pathname = usePathname();
  const isActive =
    href === "/"
      ? pathname === "/" || pathname === ""
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      className={`group relative flex items-center gap-3 rounded-lg px-4 py-3 transition-all ${
        isActive
          ? "text-foreground font-medium"
          : "text-muted-foreground hover:text-foreground"
      }`}
      href={href}
    >
      <span
        className={`absolute inset-0 -z-10 rounded-lg transition-colors ${
          isActive ? "bg-primary/10" : "group-hover:bg-primary/5"
        }`}
      />
      <Icon
        className={`h-5 w-5 ${
          isActive
            ? "text-primary"
            : "text-muted-foreground group-hover:text-foreground"
        }`}
      />
      <span>{label}</span>
    </Link>
  );
}
