"use client";

import type { MusicTrack } from "@/lib/site-content";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { Pause, Play, SkipBack, SkipForward, Volume2 } from "lucide-react";

function formatTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${mm}:${String(ss).padStart(2, "0")}`;
}

export function MusicPlayer({
  tracks,
  className,
  note,
}: {
  tracks: readonly MusicTrack[];
  className?: string;
  note?: string;
}) {
  const safeTracks = tracks.length > 0 ? tracks : [];
  const [index, setIndex] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [positionSec, setPositionSec] = React.useState(0);
  const [volume, setVolume] = React.useState(0.7);

  const current = safeTracks[index];
  const duration = current?.durationSec ?? 0;
  const progress = duration > 0 ? (positionSec / duration) * 100 : 0;

  const playTrack = React.useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(nextIndex, safeTracks.length - 1));
      setIndex(clamped);
      setPositionSec(0);
      setIsPlaying(true);
    },
    [safeTracks.length],
  );

  const next = React.useCallback(() => {
    if (safeTracks.length === 0) return;
    const nextIndex = (index + 1) % safeTracks.length;
    playTrack(nextIndex);
  }, [index, playTrack, safeTracks.length]);

  const prev = React.useCallback(() => {
    if (safeTracks.length === 0) return;
    const nextIndex = (index - 1 + safeTracks.length) % safeTracks.length;
    playTrack(nextIndex);
  }, [index, playTrack, safeTracks.length]);

  React.useEffect(() => {
    if (!isPlaying) return;
    if (!current) return;

    const id = window.setInterval(() => {
      setPositionSec((s) => {
        const nextSec = s + 1;
        if (nextSec >= current.durationSec) return current.durationSec;
        return nextSec;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [current, isPlaying]);

  React.useEffect(() => {
    if (!isPlaying) return;
    if (!current) return;
    if (positionSec < current.durationSec) return;
    next();
  }, [current, isPlaying, next, positionSec]);

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
        <div className="bg-muted relative aspect-square overflow-hidden rounded-xl border">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.25),transparent_55%),radial-gradient(circle_at_bottom,rgba(16,185,129,0.18),transparent_55%)]" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-muted-foreground text-xs tracking-widest">
              SUNO
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-muted-foreground text-sm">Now Playing</div>
              <div className="truncate text-lg font-semibold">
                {current?.title ?? "No tracks"}
              </div>
              <div className="text-muted-foreground truncate text-sm">
                {current?.artist ?? "—"}
              </div>
            </div>
            <Badge variant="outline" className="shrink-0">
              Demo
            </Badge>
          </div>

          <div className="mt-4 space-y-2">
            <Progress value={progress} />
            <div className="text-muted-foreground flex items-center justify-between text-xs">
              <span>{formatTime(positionSec)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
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
                size="icon-lg"
                className="rounded-full"
                onClick={() => setIsPlaying((v) => !v)}
                disabled={safeTracks.length === 0}
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause /> : <Play />}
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

            <div className="flex items-center gap-2">
              <Volume2 className="text-muted-foreground size-4" />
              <input
                className="accent-foreground w-36"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Volume"
              />
            </div>
          </div>

          <div className="mt-3">
            <input
              className="accent-foreground w-full"
              type="range"
              min={0}
              max={duration}
              step={1}
              value={Math.min(positionSec, duration)}
              onChange={(e) => setPositionSec(Number(e.target.value))}
              disabled={safeTracks.length === 0}
              aria-label="Seek"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium">Playlist</div>
        <div className="grid gap-2">
          {safeTracks.map((t, i) => {
            const active = i === index;
            return (
              <button
                key={t.id}
                type="button"
                className={cn(
                  "bg-card hover:bg-accent/50 flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition-colors",
                  active && "border-primary/40 bg-accent/40",
                )}
                onClick={() => playTrack(i)}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{t.title}</div>
                  <div className="text-muted-foreground truncate text-xs">
                    {t.artist}
                  </div>
                </div>
                <div className="text-muted-foreground shrink-0 text-xs">
                  {active && isPlaying ? "Playing" : formatTime(t.durationSec)}
                </div>
              </button>
            );
          })}
        </div>
        {note ? (
          <div className="text-muted-foreground text-xs">{note}</div>
        ) : null}
      </div>
    </div>
  );
}
