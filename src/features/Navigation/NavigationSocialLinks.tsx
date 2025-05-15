// src/features/Navigation/NavigationSocialLinks.tsx
"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Github, Instagram, Linkedin, Twitter } from "lucide-react";

interface SocialLink {
  href: string;
  icon: LucideIcon;
  label: string;
}

const socialLinks: SocialLink[] = [
  {
    href: "https://twitter.com/imaikosuke_",
    icon: Twitter,
    label: "X (Twitter)",
  },
  {
    href: "https://github.com/imaikosuke",
    icon: Github,
    label: "GitHub",
  },
  {
    href: "https://linkedin.com/in/imaikosuke",
    icon: Linkedin,
    label: "LinkedIn",
  },
  {
    href: "https://instagram.com/imai_smile_",
    icon: Instagram,
    label: "Instagram",
  },
];

export function NavigationSocialLinks() {
  return (
    <>
      {socialLinks.map((link) => {
        const Icon = link.icon;
        return (
          <Link
            className="group text-muted-foreground hover:text-foreground relative flex items-center gap-3 rounded-lg px-4 py-3 transition-all"
            href={link.href}
            key={link.label}
            rel="noopener noreferrer"
            target="_blank"
          >
            <span className="group-hover:bg-primary/5 absolute inset-0 -z-10 rounded-lg transition-colors" />
            <Icon className="text-muted-foreground group-hover:text-foreground h-5 w-5" />
            <span>{link.label}</span>
          </Link>
        );
      })}
    </>
  );
}
