"use client";

import type { SocialLabel, SocialLink } from "@/contents";
import type { ComponentType } from "react";
import {
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
  NoteIcon,
  SunoIcon,
  XIcon,
} from "@/components/social-icon";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const iconByLabel: Record<
  SocialLabel,
  ComponentType<{ className?: string }>
> = {
  X: XIcon,
  GitHub: GithubIcon,
  LinkedIn: LinkedinIcon,
  Instagram: InstagramIcon,
  note: NoteIcon,
  Suno: SunoIcon,
};

export function SocialIcon({ link }: { link: SocialLink }) {
  const Icon = iconByLabel[link.label];

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          asChild
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-foreground rounded-full"
        >
          <a href={link.href} target="_blank" rel="noreferrer">
            <Icon className="size-5" />
            <span className="sr-only">{link.label}</span>
          </a>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={8}>
        {link.label}
      </TooltipContent>
    </Tooltip>
  );
}
