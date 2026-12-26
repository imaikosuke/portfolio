const baseUrl = "https://music.imaikosuke.dev";

export const tracks = [
  {
    id: "neon-skyline",
    title: "Neon Skyline",
    artist: "mirrai",
    duration: 179,
  },
  { id: "hero", title: "Hero", artist: "Gracie Myers", duration: 165 },
  {
    id: "fragments-of-days",
    title: "日々のかけら",
    artist: "Kanade Kazama",
    duration: 294,
  },
  {
    id: "let-me-fly",
    title: "Let me fly",
    artist: "Seraphina Gold",
    duration: 257,
  },
  { id: "boundary-line", title: "境界線", artist: "RIO", duration: 195 },
].map((track) => ({
  ...track,
  src: `${baseUrl}/${track.id}.mp3`,
  cover: `${baseUrl}/${track.id}.jpeg`,
  captions: musicCaptions(track),
}));

function musicCaptions(track: {
  title: string;
  artist: string;
  duration: number;
}) {
  const end = formatTime(track.duration).padStart(5, "0");
  const cue = `WEBVTT\n\n00:00.000 --> ${end}.000\n♪ ${track.title} — ${track.artist} ♪\n`;
  return `data:text/vtt;charset=utf-8,${encodeURIComponent(cue)}`;
}

export function formatTime(seconds: number) {
  return `${String(Math.floor(seconds / 60))}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}
