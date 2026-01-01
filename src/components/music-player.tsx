"use client";

import type { MusicTrack } from "@/lib/site-content";
import React, { useRef, useState } from "react";
import Image from "next/image";
import { useMusic } from "@/components/music-provider";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
  FastForward,
  Pause,
  Play,
  Rewind,
  SkipBack,
  SkipForward,
  Volume2,
} from "lucide-react";

function formatTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${mm}:${String(ss).padStart(2, "0")}`;
}

export function MusicPlayer({
  tracks: _tracks,
  className,
}: {
  tracks: readonly MusicTrack[];
  className?: string;
}) {
  const {
    tracks: ctxTracks,
    isPlaying,
    positionSec,
    durationSec,
    volume,
    current,
    next,
    prev,
    togglePlay,
    setVolume: setVolumeFromCtx,
    seek,
  } = useMusic();

  const safeTracks = ctxTracks;
  const duration = durationSec ?? current?.durationSec ?? 0;
  const progress = duration > 0 ? (positionSec / duration) * 100 : 0;
  const isSeekingRef = useRef(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverLeft, setHoverLeft] = useState<string | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const seekRelative = (deltaSec: number) => {
    const currentPos = positionSec ?? 0;
    const newPos = Math.max(0, Math.min(duration, currentPos + deltaSec));
    seek(newPos);
  };

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="grid items-stretch gap-4 sm:grid-cols-[120px_1fr]">
        <div className="mx-auto h-40 w-40 sm:mx-0 sm:h-auto sm:w-full">
          <div className="bg-muted relative h-full w-full overflow-hidden rounded-xl border">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.25),transparent_55%),radial-gradient(circle_at_bottom,rgba(16,185,129,0.18),transparent_55%)]" />
            {current?.coverUrl ? (
              <div className="absolute inset-0">
                <Image
                  src={current.coverUrl}
                  alt={current.title ?? "cover"}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="absolute inset-0 grid place-items-center" />
            )}
          </div>
        </div>

        <div className="flex h-40 min-w-0 flex-col justify-between sm:h-auto">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex min-w-0 items-baseline gap-3">
                <div className="min-w-0 flex-1 truncate text-lg font-semibold">
                  {current?.title ?? "No tracks"}
                </div>
                <div className="text-muted-foreground min-w-0 truncate text-sm">
                  {current?.artist ?? "—"}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div
              className="relative"
              role="button"
              tabIndex={0}
              onPointerDown={(e: React.PointerEvent<HTMLDivElement>) => {
                if (safeTracks.length === 0) return;
                const target = e.currentTarget as HTMLDivElement;
                const rect = target.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const fraction = Math.max(0, Math.min(1, clickX / rect.width));
                seek(fraction * duration);
                isSeekingRef.current = true;
                try {
                  target.setPointerCapture(e.pointerId);
                } catch {
                  // ignore
                }
              }}
              onPointerMove={(e: React.PointerEvent<HTMLDivElement>) => {
                const target = e.currentTarget as HTMLDivElement;
                const rect = target.getBoundingClientRect();
                const moveX = e.clientX - rect.left;
                const fraction = Math.max(0, Math.min(1, moveX / rect.width));
                setHoverLeft(`${fraction * 100}%`);
                setHoverTime(fraction * duration);
                setIsHovering(true);
                if (isSeekingRef.current) {
                  seek(fraction * duration);
                }
              }}
              onPointerUp={(e: React.PointerEvent<HTMLDivElement>) => {
                if (isSeekingRef.current) {
                  isSeekingRef.current = false;
                  try {
                    (e.currentTarget as HTMLDivElement).releasePointerCapture(
                      e.pointerId,
                    );
                  } catch {
                    // ignore
                  }
                }
              }}
              onPointerCancel={() => {
                isSeekingRef.current = false;
                setIsHovering(false);
                setHoverTime(null);
              }}
              onPointerLeave={() => {
                setIsHovering(false);
                setHoverTime(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  const target = e.currentTarget as HTMLDivElement;
                  const rect = target.getBoundingClientRect();
                  const clickX =
                    rect.width * (positionSec / Math.max(1, duration));
                  const fraction = Math.max(
                    0,
                    Math.min(1, clickX / rect.width),
                  );
                  seek(fraction * duration);
                }
              }}
              style={{
                cursor: safeTracks.length === 0 ? undefined : "pointer",
              }}
            >
              <Progress value={progress} />

              <div className="pointer-events-none absolute inset-0">
                {isHovering && hoverTime !== null && hoverLeft && (
                  <div
                    className="bg-card absolute -top-9 rounded-md px-2 py-1 text-xs shadow"
                    style={{
                      left: hoverLeft,
                      transform: "translateX(-50%)",
                    }}
                  >
                    {formatTime(hoverTime)}
                  </div>
                )}
              </div>
            </div>
            <div className="text-muted-foreground flex items-center justify-between text-xs">
              <span>{formatTime(positionSec)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-full"
                onClick={prev}
                disabled={safeTracks.length === 0}
                aria-label="Previous"
              >
                <SkipBack />
              </Button>
              <Button
                type="button"
                size="icon"
                className="rounded-full"
                onClick={() => seekRelative(-10)}
                disabled={safeTracks.length === 0}
                aria-label="Rewind 10 seconds"
              >
                <Rewind />
              </Button>
              <Button
                type="button"
                size="icon-lg"
                className="rounded-full"
                onClick={togglePlay}
                disabled={safeTracks.length === 0}
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause /> : <Play />}
              </Button>
              <Button
                type="button"
                size="icon"
                className="rounded-full"
                onClick={() => seekRelative(10)}
                disabled={safeTracks.length === 0}
                aria-label="Forward 10 seconds"
              >
                <FastForward />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-full"
                onClick={next}
                disabled={safeTracks.length === 0}
                aria-label="Next"
              >
                <SkipForward />
              </Button>
            </div>

            <div className="hidden items-center justify-center gap-2 sm:flex sm:justify-end">
              <Volume2 className="text-muted-foreground size-4" />
              <input
                className="accent-foreground w-32 sm:w-36"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolumeFromCtx(Number(e.target.value))}
                aria-label="Volume"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
