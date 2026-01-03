"use client";

import type { MusicTrack } from "@/lib/site-content";
import * as React from "react";

type MusicContextValue = {
  tracks: readonly MusicTrack[];
  index: number;
  isPlaying: boolean;
  positionSec: number;
  durationSec: number;
  volume: number;
  current?: MusicTrack;
  playTrack: (i: number) => void;
  next: () => void;
  prev: () => void;
  togglePlay: () => void;
  setVolume: (v: number) => void;
  seek: (sec: number) => void;
};

const MusicContext = React.createContext<MusicContextValue | undefined>(
  undefined,
);

export function useMusic() {
  const ctx = React.useContext(MusicContext);
  if (!ctx) {
    throw new Error("useMusic must be used within MusicProvider");
  }
  return ctx;
}

export function MusicProvider({
  children,
  tracks = [],
}: {
  children: React.ReactNode;
  tracks?: readonly MusicTrack[];
}) {
  const safeTracks = tracks.length > 0 ? tracks : [];
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  const [index, setIndex] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [positionSec, setPositionSec] = React.useState(0);
  const [durationSec, setDurationSec] = React.useState<number | null>(null);
  const [volume, setVolumeState] = React.useState(0.7);

  const current = safeTracks[index];

  // keep a ref of isPlaying to avoid putting isPlaying into the [current] effect deps
  const isPlayingRef = React.useRef(isPlaying);
  React.useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // ref to avoid frequent state updates from high-frequency timeupdate events
  const lastReportedPosRef = React.useRef<number>(-1);

  // initialize audio element once
  React.useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = document.createElement("audio");
      audioRef.current.preload = "metadata";
    }
    return () => {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        try {
          audio.removeAttribute("src");
        } catch {
          // ignore
        }
      }
      audioRef.current = null;
    };
  }, []);

  // load / swap audio src when current track changes
  // load / swap audio src when current track changes (do not react to play/pause here)
  React.useEffect(() => {
    const audio = audioRef.current;
    setPositionSec(0);
    setDurationSec(null);
    if (!audio) return;
    if (current?.src) {
      audio.src = current.src;
      audio.load();
    } else {
      audio.removeAttribute("src");
      audio.load();
    }
    // if a new track was selected and we're already playing, start playback
    if (isPlayingRef.current) {
      void audio.play().catch(() => {
        // autoplay may be blocked; ensure UI reflects actual playback state
        setIsPlaying(false);
      });
    }
  }, [current]);

  // respond to play/pause changes without reloading the audio element
  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      void audio.play().catch(() => {
        // autoplay may be blocked; ensure UI reflects actual playback state
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  // timeupdate / metadata / ended handlers

  // sync volume to audio element
  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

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
    setIndex((i) => (i + 1) % safeTracks.length);
    setIsPlaying(true);
  }, [safeTracks.length]);

  const prev = React.useCallback(() => {
    if (safeTracks.length === 0) return;
    setIndex((i) => (i - 1 + safeTracks.length) % safeTracks.length);
    setIsPlaying(true);
  }, [safeTracks.length]);

  const togglePlay = React.useCallback(() => {
    setIsPlaying((v) => !v);
  }, []);

  const setVolume = React.useCallback((v: number) => {
    setVolumeState(v);
  }, []);

  const seek = React.useCallback((sec: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = sec;
    setPositionSec(Math.max(0, Math.floor(sec)));
  }, []);

  // timeupdate / metadata / ended / error handlers
  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => {
      const pos = Math.max(0, Math.floor(audio.currentTime));
      if (lastReportedPosRef.current !== pos) {
        lastReportedPosRef.current = pos;
        setPositionSec(pos);
      }
    };
    const onLoaded = () => {
      const d = isFinite(audio.duration)
        ? Math.floor(audio.duration)
        : (current?.durationSec ?? 0);
      setDurationSec(d);
    };
    const onEnded = () => {
      // advance to next track automatically
      next();
    };
    const onError = () => {
      // mark as not playing and surface duration/state
      console.error("Audio element error", audio.error);
      setIsPlaying(false);
      setDurationSec((prev) => prev ?? 0);
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, [index, next, current]);

  const value: MusicContextValue = {
    tracks: safeTracks,
    index,
    isPlaying,
    positionSec,
    durationSec: durationSec ?? current?.durationSec ?? 0,
    volume: volume,
    current,
    playTrack,
    next,
    prev,
    togglePlay,
    setVolume,
    seek,
  };

  return (
    <MusicContext.Provider value={value}>{children}</MusicContext.Provider>
  );
}
