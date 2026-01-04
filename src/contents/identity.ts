import type { SocialLink } from "./types";

export const identity = {
  name: "Kosuke Imai",
  headline: "Software Engineer / University Student / Blogger",
  tagline: "Passionate about Obsidian, Raycast, and Cursor.",
  location: "Tokyo, Japan",
  birthDateISO: "2004-02-25",
  // avatarSrc: "/imaikosuke.jpg",
  avatarSrc: "/astronut-icon.png",
  socials: [
    { label: "X", href: "https://x.com/imaikosuke_" },
    { label: "GitHub", href: "https://github.com/imaikosuke" },
    { label: "LinkedIn", href: "https://linkedin.com/in/imaikosuke" },
    { label: "Instagram", href: "https://instagram.com/imai_smile_" },
    { label: "note", href: "https://note.com/imaikosuke" },
    { label: "Suno", href: "https://suno.com/@imaikosuke" },
  ] satisfies SocialLink[],
} as const;
