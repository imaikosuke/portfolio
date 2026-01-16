import type { MusicTrack } from "./types";

const R2_MUSIC_BASE_URL = "https://music.imaikosuke.com";

export const music = {
  title: "Music",
  tracks: [
    {
      id: "hero",
      title: "Hero",
      artist: "Gracie Myers",
      durationSec: 165, // 2m45s
      src: `${R2_MUSIC_BASE_URL}/hero.mp3`,
      coverUrl: `${R2_MUSIC_BASE_URL}/hero.jpeg`,
    },
    {
      id: "fragments-of-days",
      title: "日々のかけら",
      artist: "Kanade Kazama",
      durationSec: 294, // 4m54s
      src: `${R2_MUSIC_BASE_URL}/fragments-of-days.mp3`,
      coverUrl: `${R2_MUSIC_BASE_URL}/fragments-of-days.jpeg`,
    },
    {
      id: "let-me-fly",
      title: "Let me fly",
      artist: "Seraphina Gold",
      durationSec: 257, // 4m17s
      src: `${R2_MUSIC_BASE_URL}/let-me-fly.mp3`,
      coverUrl: `${R2_MUSIC_BASE_URL}/let-me-fly.jpeg`,
    },
    {
      id: "neon-skyline",
      title: "Neon Skyline",
      artist: "mirrai",
      durationSec: 179, // 2m59s
      src: `${R2_MUSIC_BASE_URL}/neon-skyline.mp3`,
      coverUrl: `${R2_MUSIC_BASE_URL}/neon-skyline.jpeg`,
    },
  ] satisfies MusicTrack[],
} as const;
