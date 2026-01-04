import type { MusicTrack } from "./types";

export const music = {
  title: "Music",
  tracks: [
    {
      id: "hero",
      title: "Hero",
      artist: "Gracie Myers",
      durationSec: 165, // 2m45s
      src: "/music/audio/hero.mp3",
      coverUrl: "/music/cover-art/hero.jpeg",
    },
    {
      id: "fragments-of-days",
      title: "日々のかけら",
      artist: "Kanade Kazama",
      durationSec: 294, // 4m54s
      src: "/music/audio/fragments-of-days.mp3",
      coverUrl: "/music/cover-art/fragments-of-days.jpeg",
    },
    {
      id: "let-me-fly",
      title: "Let me fly",
      artist: "Seraphina Gold",
      durationSec: 257, // 4m17s
      src: "/music/audio/let-me-fly.mp3",
      coverUrl: "/music/cover-art/let-me-fly.jpeg",
    },
    {
      id: "neon-skyline",
      title: "Neon Skyline",
      artist: "mirrai",
      durationSec: 179, // 2m59s
      src: "/music/audio/neon-skyline.mp3",
      coverUrl: "/music/cover-art/neon-skyline.jpeg",
    },
  ] satisfies MusicTrack[],
} as const;
