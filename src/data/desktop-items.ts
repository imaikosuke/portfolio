export type DesktopItem = {
  id: string;
  label: string;
  href: string;
  icon: string;
  preview: string;
  kind: string;
  line: string;
  desktop: { x: number; y: number };
  mobile: { x: number; y: number };
  external?: boolean;
};

/**
 * Home のデスクトップアイコン。中身を差し替えるときはこの配列だけ編集する。
 * 座標はステージ中央からのオフセット（px）。
 */
export const desktopItems: DesktopItem[] = [
  {
    id: "today-pane",
    label: "Today Pane",
    href: "https://github.com/imaikosuke/obsidian-today-pane",
    icon: "/icons/today-pane.svg",
    preview: "/icons/today-pane.svg",
    kind: "Obsidian Plugin",
    line: "今日のデイリーノートをサイドバーに出します。",
    desktop: { x: -380, y: -230 },
    mobile: { x: -156, y: -148 },
    external: true,
  },
  {
    id: "r2-sync",
    label: "R2 Sync",
    href: "https://github.com/imaikosuke/obsidian-cloudflare-r2-sync",
    icon: "/icons/r2-sync.svg",
    preview: "/icons/r2-sync.svg",
    kind: "Obsidian Plugin",
    line: "ノートの画像を Cloudflare R2 へ送ります。",
    desktop: { x: 300, y: -240 },
    mobile: { x: 98, y: -148 },
    external: true,
  },
  {
    id: "blog",
    label: "Blog",
    href: "https://blog.imaikosuke.dev/",
    icon: "/icons/blog.svg",
    preview: "/icons/blog.svg",
    kind: "Writing",
    line: "blog.imaikosuke.dev の記事です。",
    desktop: { x: 360, y: 40 },
    mobile: { x: 13, y: -112 },
    external: true,
  },
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/imaikosuke/",
    icon: "/icons/github.svg",
    preview: "/icons/github.svg",
    kind: "Profile",
    line: "公開しているリポジトリです。",
    desktop: { x: -390, y: 30 },
    mobile: { x: -71, y: -112 },
    external: true,
  },
];
