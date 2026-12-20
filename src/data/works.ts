export type WorkItem = {
  id: string;
  title: string;
  kind: string;
  href: string;
  image: string;
  summary: string;
  external?: boolean;
};

/**
 * Works 一覧。詳細ページがまだ無い項目は external で外部へ出す。
 */
export const works: WorkItem[] = [
  {
    id: "today-pane",
    title: "Today Pane",
    kind: "Obsidian Plugin",
    href: "https://github.com/imaikosuke/obsidian-today-pane",
    image: "/icons/today-pane.svg",
    summary: "起動時に今日のデイリーノートを右サイドバーへ出します。",
    external: true,
  },
  {
    id: "r2-sync",
    title: "Cloudflare R2 Sync",
    kind: "Obsidian Plugin",
    href: "https://github.com/imaikosuke/obsidian-cloudflare-r2-sync",
    image: "/icons/r2-sync.svg",
    summary: "ノート画像を Cloudflare R2 に同期します。",
    external: true,
  },
  {
    id: "blog",
    title: "Personal Blog",
    kind: "Writing",
    href: "https://blog.imaikosuke.dev/",
    image: "/icons/blog.svg",
    summary: "技術や日常の記録を blog.imaikosuke.dev に書いています。",
    external: true,
  },
];
