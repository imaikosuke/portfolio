"use client";

import type { SocialLink } from "@/lib/site-content";
import type { ComponentType } from "react";
import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { calculateAge } from "@/lib/date";
import { Cake, Github, Instagram, Linkedin, MapPin, X } from "lucide-react";

const iconByLabel: Record<string, ComponentType<{ className?: string }>> = {
  X,
  GitHub: Github,
  LinkedIn: Linkedin,
  Instagram,
};

function SocialIcon({ link }: { link: SocialLink }) {
  const Icon = iconByLabel[link.label] ?? X;
  const isNote = link.label === "note";
  const isSuno = link.label === "Suno";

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
            {isNote ? (
              <span
                aria-hidden
                className="inline-block size-[28px] bg-current opacity-90"
                style={{
                  WebkitMaskImage: "url(/note-logo.svg)",
                  maskImage: "url(/note-logo.svg)",
                  WebkitMaskRepeat: "no-repeat",
                  maskRepeat: "no-repeat",
                  WebkitMaskPosition: "center",
                  maskPosition: "center",
                  WebkitMaskSize: "contain",
                  maskSize: "contain",
                }}
              />
            ) : isSuno ? (
              <span
                aria-hidden
                className="inline-block size-[18px] bg-current opacity-90"
                style={{
                  WebkitMaskImage: "url(/suno-logo.svg)",
                  maskImage: "url(/suno-logo.svg)",
                  WebkitMaskRepeat: "no-repeat",
                  maskRepeat: "no-repeat",
                  WebkitMaskPosition: "center",
                  maskPosition: "center",
                  WebkitMaskSize: "contain",
                  maskSize: "contain",
                }}
              />
            ) : (
              <Icon className="size-5" />
            )}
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

export function HeroProfile({
  name,
  headline,
  tagline,
  location,
  birthDateISO,
  avatarSrc,
  socials,
}: {
  name: string;
  headline: string;
  tagline: string;
  location: string;
  birthDateISO: string;
  avatarSrc: string;
  socials: SocialLink[];
}) {
  const age = calculateAge(birthDateISO);
  const [overlayVisible, setOverlayVisible] = useState(false);

  return (
    <div className="flex flex-1 flex-col justify-center">
      <div className="mt-10 grid gap-8 md:grid-cols-[160px_1fr] md:items-start">
        <div
          tabIndex={0}
          onClick={() => setOverlayVisible((v) => !v)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setOverlayVisible((v) => !v);
            }
          }}
          className="bg-background/30 ring-foreground/10 group relative size-36 overflow-hidden rounded-full border shadow-2xl ring-1 dark:shadow-none dark:drop-shadow-[0_0_25px_rgba(255,255,255,0.3)]"
        >
          {/* Base avatar image (no grayscale) */}
          <Image
            src={avatarSrc}
            alt={name}
            fill
            sizes="144px"
            className="absolute inset-0 transform-gpu rounded-full object-cover transition-all duration-300"
            priority
          />

          {/* Hover overlay: fades in `astronut-back-icon.png` on group hover (both light/dark) */}
          <Image
            src="/astronut-back-icon.png"
            alt=""
            aria-hidden={true}
            fill
            sizes="144px"
            className={`absolute inset-0 transform-gpu rounded-full object-cover transition-opacity duration-300 will-change-[opacity] group-hover:opacity-100 ${overlayVisible ? "opacity-100" : "opacity-0"}`}
            priority
          />
        </div>

        <div className="min-w-0">
          <p className="text-muted-foreground text-sm">Hello, I&apos;m</p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            {name}
          </h1>
          <p className="text-muted-foreground mt-2 text-sm tracking-[0.12em] sm:text-base">
            {headline.toUpperCase()}
          </p>

          <p className="text-muted-foreground mt-5 text-base text-balance sm:text-lg">
            &quot;{tagline}&quot;
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="bg-background/40 text-muted-foreground inline-flex items-center gap-1.5 rounded-full border px-3 py-1 backdrop-blur">
              <MapPin className="size-4" />
              {location}
            </span>
            <span className="bg-background/40 text-muted-foreground inline-flex items-center gap-1.5 rounded-full border px-3 py-1 backdrop-blur">
              <Cake className="size-4" />
              {age} y/o
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {socials.map((s) => (
              <SocialIcon key={s.href} link={s} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
