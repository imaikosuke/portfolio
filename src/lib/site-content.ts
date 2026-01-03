export type SocialLink = {
  label: string;
  href: string;
};

export type TimelineItem = {
  period: string;
  org: string;
  role: string;
};

export type ProjectItem = {
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  href?: string;
};

export type MusicTrack = {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  src?: string;
  coverUrl?: string;
  embedUrl?: string;
  license?: string;
};

export type BookSeed = {
  id: number;
  isbn: string;
};

export type BookItem = {
  id: number;
  isbn: string;
  title: string;
  author: string;
  coverUrl: string;
  googleBooksVolumeId?: string;
};

export type HackathonItem = {
  date: string;
  name: string;
  url: string;
};

export type SpeakerItem = {
  date: string;
  name: string;
  url: string;
};

const readBooksIsbns = [
  "9784041098790",
  "9784799327661",
  "9784297140618",
  "9784492042694",
  "9784774142043",
  "9784297127473",
  "9784295200307",
  "9784295202905",
  "9784022518378",
  "9784344409996",
  "9784866511245",
  "9784799113219",
] as const;

export const siteContent = {
  identity: {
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
  },
  engineering: {
    timeline: [
      {
        period: "2025.10 - 2026.03",
        org: "monopo Tokyo, Inc.",
        role: "Internship",
      },
      {
        period: "2025.03 - 2025.04",
        org: "Mercari, Inc.",
        role: "Internship",
      },
      {
        period: "2024.12 - 2025.06",
        org: "Mapbox Japan LLC",
        role: "Industry-Academia Collaboration",
      },
      { period: "2024.10 - 2024.11", org: "Kiei Inc.", role: "Contractor" },
      {
        period: "2024.09.02 - 09.13",
        org: "LayerX Inc.",
        role: "Internship",
      },
      {
        period: "2024.07 - 2024.08",
        org: "Michibiku Group, Inc.",
        role: "Contractor",
      },
      {
        period: "2024.01 - 2024.02",
        org: "NTTPC Communications, Inc.",
        role: "Internship",
      },
      { period: "2023.08 - 2025.03", org: "42Tokyo", role: "Student" },
      { period: "2022.08 - 2023.08", org: "dip, Inc.", role: "Contractor" },
      {
        period: "2022.04 - 2026.03",
        org: "IPUT",
        role: "Student",
      },
    ] satisfies TimelineItem[],
    projects: [
      {
        title: "Portfolio Site",
        subtitle: "Web",
        description:
          "This is the portfolio site you are currently viewing. Thank you!",
        tags: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
      },
      {
        title: "Today Pane",
        subtitle: "Obsidian Plugin",
        description:
          "A plugin that automatically displays the daily notes in the sidebar of Obsidian.",
        tags: ["TypeScript", "Obsidian API"],
        href: "https://github.com/imaikosuke/obsidian-today-pane",
      },
      {
        title: "Moon Phase",
        subtitle: "Obsidian Plugin",
        description:
          "A plugin that displays the phase information of the current month in Obsidian.",
        tags: ["TypeScript", "Obsidian API"],
        href: "https://github.com/imaikosuke/obsidian-moon-phase",
      },
      {
        title: "dotfiles",
        subtitle: "CLI",
        description: "Optimized for speed and minimalistic UI with Ghostty",
        tags: ["Shell", "Zsh", "Ghostty"],
        href: "https://github.com/imaikosuke/dotfiles",
      },
    ] satisfies ProjectItem[],
    hackathon: [
      {
        date: "2025/10/30",
        name: "Tokyo AI Hackathon",
        url: "https://raycast.connpass.com/event/369928/",
      },
      {
        date: "2024/11/10",
        name: "技育展2024",
        url: "https://talent.supporterz.jp/geekten/2024/",
      },
      {
        date: "2024/09/27-2024/09/30",
        name: "Mercari AI/LLM Hackathon",
        url: "https://note.com/imaikosuke/n/nc940976b8dbf",
      },
      {
        date: "2024/08/30",
        name: "Live Excitement Products Hackathon Tokyo",
        url: "https://www.craftstadium.com/blog/hilight-RR240831",
      },
      {
        date: "2023/12/15",
        name: "パーティクル検知クエスト2023",
        url: "https://42tokyo.jp/news/2023-12-22-nb2tjqr9d/",
      },
    ] satisfies HackathonItem[],
    speaker: [
      {
        date: "2024/11/30",
        name: "Google Developer Group DevFest Tokyo 2024",
        url: "https://gdg-tokyo.connpass.com/event/335192/",
      },
    ] satisfies SpeakerItem[],
  },
  lifestyle: {
    music: {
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
    },
    books: {
      title: "Bookshelf",
      items: readBooksIsbns.map((isbn, i) => ({ id: i + 1, isbn })),
    },
    health: {
      title: "Health Status",
      readinessScore: 85,
    },
  },
} as const;
