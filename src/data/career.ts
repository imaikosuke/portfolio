import type { Technology } from "./technologies";

type Experience = {
  id: string;
  name: string;
  organization: string;
  website: string;
  role: string;
  start: string;
  end?: string;
  description: string;
  technologies: Technology[];
};

export const career: Experience[] = [
  {
    id: "dmm",
    website: "https://dmm-corp.com/",
    name: "DMM.com",
    organization: "合同会社DMM.com",
    role: "ソフトウェアエンジニア",
    start: "2026/04",
    description:
      "26新卒の正社員として入社。大規模ECアプリケーションのWebフロントエンドの開発に従事しています。テストの設計と改善・CI/CDパイプラインの最適化・依存パッケージ更新の運用などAI時代に適したFrontend Opsに力を入れて取り組んでいます。",
    technologies: [
      "typescript",
      "react",
      "nextjs",
      "tailwindcss",
      "storybook",
      "react-hook-form",
      "zod",
      "graphql",
      "urql",
      "vitest",
      "testing-library",
      "msw",
      "playwright",
      "biome",
      "eslint",
      "nodejs",
      "pnpm",
      "mise",
      "vite",
      "turborepo",
      "docker",
      "github-actions",
      "renovate",
      "datadog",
      "grokbuild",
      "claude-code",
      "figma",
      "miro",
      "slack",
    ],
  },
  {
    id: "monopo",
    website: "https://monopo.co.jp/",
    name: "monopo Tokyo",
    organization: "株式会社monopo Tokyo",
    role: "インターン",
    start: "2025/10",
    end: "2026/03",
    description:
      "社会人になる前日までインターンとして在籍。新規事業の立ち上げからPoCに携わる。グローバルクリエイティブエージェンシーなため、普段は自分が会わない業界の人と交流する経験となる。",
    technologies: ["typescript", "react", "nextjs", "supabase", "slack"],
  },
  {
    id: "mercari",
    website: "https://about.mercari.com/",
    name: "Mercari",
    organization: "株式会社メルカリ",
    role: "インターン",
    start: "2025/03",
    end: "2025/04",
    description:
      "メルカリが主催したハッカソンに参加したことをきっかけに、就業型インターンとして「メルカリ ハロ」の事業に携わりました。カスタマーサクセス向けの社内ツールのWebフロントエンド開発に従事しました。",
    technologies: [
      "typescript",
      "react",
      "nextjs",
      "tailwindcss",
      "storybook",
      "react-hook-form",
      "zod",
      "graphql",
      "apollo",
      "vitest",
      "testing-library",
      "msw",
      "playwright",
      "nodejs",
      "pnpm",
      "grokbuild",
      "figma",
      "slack",
    ],
  },
  {
    id: "mapbox",
    website: "https://www.mapbox.com/ja",
    name: "Mapbox Japan",
    organization: "合同会社Mapbox Japan",
    role: "産学連携",
    start: "2024/12",
    end: "2025/06",
    description:
      "大学とMapbox Japanの産学連携プロジェクトに参画。Mapboxの地図プラットフォームを活用した新しいソリューションの提案として、インタラクティブに地図と連携するドキュメンテーションアプリを開発しました。",
    technologies: ["typescript", "react", "nextjs", "mapbox"],
  },
  {
    id: "layerx",
    website: "https://layerx.co.jp/",
    name: "LayerX",
    organization: "株式会社LayerX",
    role: "サマーインターン",
    start: "2024/09/02",
    end: "2024/09/13",
    description:
      "LayerXが初めて開催したソフトウェアエンジニア向けのサマーインターンに参加。法人クレジットカードを題材にしたWebアプリケーションをチームでフルスタック開発しました。プロダクトを作る難しさとスキーマ駆動開発を学ぶ。",
    technologies: [
      "typescript",
      "react",
      "nextjs",
      "graphql",
      "apollo",
      "go",
      "gqlgen",
      "mysql",
      "slack",
    ],
  },
  {
    id: "nttpc",
    website: "https://www.nttpc.co.jp/",
    name: "NTTPC Communications",
    organization: "株式会社NTTPC Communications",
    role: "インターン",
    start: "2024/01",
    end: "2024/02",
    description:
      "エンジニアとして初めての就業型インターンに参加。ペアプログラミングを通じて実務でのチーム開発を体験。",
    technologies: [
      "typescript",
      "react",
      "python",
      "django",
      "jest",
      "testing-library",
      "slack",
    ],
  },
  {
    id: "42tokyo",
    website: "https://42tokyo.jp/",
    name: "42Tokyo",
    organization: "42Tokyo",
    role: "学生",
    start: "2023/10",
    end: "2025/03",
    description:
      "2023年8月に行われた入学試験Piscineに合格して10月に入学。C言語による課題をもとにしたピアラーニングを通して、プログラミングの楽しさを知る。",
    technologies: ["c", "ubuntu", "virtualbox"],
  },
  {
    id: "dip",
    website: "https://www.dip-net.co.jp/",
    name: "dip",
    organization: "dip株式会社",
    role: "インターン",
    start: "2022/08",
    end: "2023/08",
    description:
      "ライター兼ディレクターとしてAIメディア「AINOW」の運営に携わりました。学びを得ながらお金を稼ぎたいと思い大学1年生の頃からインターンとして在籍して、SEOを学びました。42Tokyoの存在を知るきっかけとなる。",
    technologies: [
      "php",
      "wordpress",
      "google-search-console",
      "google-analytics",
      "seo",
    ],
  },
  {
    id: "iput",
    website: "https://www.iput.ac.jp/tokyo/",
    name: "IPUT",
    organization: "IPUT",
    role: "大学生",
    start: "2022/04",
    end: "2026/03",
    description:
      "2020年に開学した東京国際工科専門職大学（IPUT）。座学より実践を重視していることに惹かれて3期生として入学。コンピュータサイエンスを学びながら個人でWeb開発に取り組み、2026年3月に卒業。",
    technologies: ["computer-science", "slack"],
  },
];
