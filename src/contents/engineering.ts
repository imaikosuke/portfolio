import type {
  HackathonItem,
  ProjectItem,
  SpeakerItem,
  TimelineItem,
} from "./types";

export const engineering = {
  timeline: [
    {
      period: "2026.04 - Present",
      org: "DMM.com LLC",
      role: "Full-time",
      url: "https://dmm-corp.com/",
    },
    {
      period: "2025.10 - 2026.03",
      org: "monopo Tokyo, Inc.",
      role: "Internship",
      url: "https://monopo.co.jp/",
    },
    {
      period: "2025.03 - 2025.04",
      org: "Mercari, Inc.",
      role: "Internship",
      url: "https://about.mercari.com/",
    },
    {
      period: "2024.12 - 2025.06",
      org: "Mapbox Japan LLC",
      role: "Industry-Academia Collaboration",
      url: "https://mapbox.jp/",
    },
    {
      period: "2024.10 - 2024.11",
      org: "Kiei Inc.",
      role: "Contractor",
      url: "https://kiei-inc.com/",
    },
    {
      period: "2024.09.02 - 09.13",
      org: "LayerX Inc.",
      role: "Internship",
      url: "https://layerx.co.jp/",
    },
    {
      period: "2024.07 - 2024.08",
      org: "Michibiku Group, Inc.",
      role: "Contractor",
      url: "https://michibikugroup.co.jp/",
    },
    {
      period: "2024.01 - 2024.02",
      org: "NTTPC Communications, Inc.",
      role: "Internship",
      url: "https://www.nttpc.co.jp/",
    },
    {
      period: "2023.08 - 2025.03",
      org: "42Tokyo",
      role: "Student",
      url: "https://42tokyo.jp/",
    },
    {
      period: "2022.08 - 2023.08",
      org: "dip, Inc.",
      role: "Contractor",
      url: "https://www.dip-net.co.jp/",
    },
    {
      period: "2022.04 - 2026.03",
      org: "IPUT",
      role: "Student",
      url: "https://iput.ac.jp/tokyo/",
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
      title: "Personal Blog",
      subtitle: "Web",
      description:
        "A personal blog built with Astro, featuring Markdown, full-text search, and view transitions.",
      tags: ["Astro", "TypeScript", "Cloudflare Workers"],
      href: "https://blog.imaikosuke.dev",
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
      title: "Cloudflare R2 Sync",
      subtitle: "Obsidian Plugin",
      description:
        "Syncs local note images to Cloudflare R2 and replaces links with public URLs.",
      tags: ["TypeScript", "Obsidian API", "Cloudflare R2"],
      href: "https://github.com/imaikosuke/obsidian-cloudflare-r2-sync",
    },
    {
      title: "Simple Git",
      subtitle: "Obsidian Plugin",
      description:
        "Push-only Git sync for Obsidian vaults — stage, commit, and push changes.",
      tags: ["TypeScript", "Obsidian API"],
      href: "https://github.com/imaikosuke/obsidian-simple-git",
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
} as const;
