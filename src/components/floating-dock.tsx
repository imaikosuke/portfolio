"use client";

import * as React from "react";
import { MusicPlayer } from "@/components/music-player";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { siteContent } from "@/lib/site-content";
import { cn } from "@/lib/utils";
import { Code2, Coffee, Play, User } from "lucide-react";

type DockItem = {
  id: string;
  label: string;
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
};

const dockItems: DockItem[] = [
  { id: "user", label: "User", href: "#identity", Icon: User },
  {
    id: "engineering",
    label: "Engineering",
    href: "#engineering",
    Icon: Code2,
  },
  { id: "lifestyle", label: "Lifestyle", href: "#lifestyle", Icon: Coffee },
];

function DockLink({ item }: { item: DockItem }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button asChild variant="ghost" size="icon" className="rounded-xl">
          <a href={item.href} aria-label={item.label}>
            <item.Icon />
          </a>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={10}>
        {item.label}
      </TooltipContent>
    </Tooltip>
  );
}

export function FloatingDock({ className }: { className?: string }) {
  const [open, setOpen] = React.useState(false);

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-4 z-50 flex justify-center px-4",
        className,
      )}
    >
      <div className="bg-background/70 supports-backdrop-filter:bg-background/50 flex items-center gap-1 rounded-2xl border p-1 shadow-lg backdrop-blur">
        {dockItems.map((item) => (
          <DockLink key={item.id} item={item} />
        ))}

        <div className="bg-border mx-1 h-6 w-px" />

        <Drawer open={open} onOpenChange={setOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <DrawerTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="rounded-xl"
                  aria-label="Open player"
                >
                  <Play />
                </Button>
              </DrawerTrigger>
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={10}>
              Player
            </TooltipContent>
          </Tooltip>

          <DrawerContent className="z-9999">
            <DrawerHeader>
              <DrawerTitle>Music Player</DrawerTitle>
              <DrawerDescription>Suno demo UI (no audio yet)</DrawerDescription>
            </DrawerHeader>
            <div className="px-4 pb-6">
              <MusicPlayer
                tracks={siteContent.lifestyle.music.tracks}
                note={siteContent.lifestyle.music.note}
              />
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </div>
  );
}
