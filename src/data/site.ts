export const site = {
  name: "@imaikosuke",
  title: "imaikosuke.dev",
  description:
    "東京在住のソフトウェアエンジニア @imaikosuke の個人サイトです。",
  locale: "ja-JP",
  timeZone: "Asia/Tokyo",
  blogUrl: "https://blog.imaikosuke.dev/",
  blogRssUrl: "https://blog.imaikosuke.dev/rss.xml",
  copyrightYear: 2026,
} as const;

export const navItems = [
  { href: "/", label: "Home", index: 1 },
  { href: "/about", label: "About", index: 2 },
  { href: "/works", label: "Works", index: 3 },
  { href: "/contacts", label: "Contacts", index: 4 },
] as const;

export const contactLinks = [
  { href: "https://github.com/imaikosuke/", label: "GitHub", id: "imaikosuke" },
  { href: "https://x.com/imaikosuke/", label: "X", id: "imaikosuke" },
  {
    href: "https://www.linkedin.com/in/imaikosuke/",
    label: "LinkedIn",
    id: "imaikosuke",
  },
] as const;

export const footerLinks = [
  ...contactLinks,
  { href: "https://blog.imaikosuke.dev/", label: "Blog", id: "blog" },
] as const;
