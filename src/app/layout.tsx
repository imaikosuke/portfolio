import type { Metadata } from "next";

import "./globals.css";

import { MusicProvider } from "@/components/music-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { music } from "@/contents";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "https://www.imaikosuke.com";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: "imaikosuke",
  description:
    "imaikosuke - Personal Portfolio",
  keywords: [
    "portfolio",
    "software engineer",
    "web developer",
    "Blogger",
    "Next.js",
    "Kosuke Imai",
    "imaikosuke",
  ],
  authors: [{ name: "Kosuke Imai" }],
  creator: "Kosuke Imai",
  publisher: "Kosuke Imai",
  category: "portfolio",
  openGraph: {
    title: "imaikosuke",
    description: "imaikosuke - Personal Portfolio",
    url: baseUrl,
    siteName: "imaikosuke",
    locale: "ja_JP",
    type: "website",
    images: [
      {
        url: "/ogp.png",
        width: 1200,
        height: 630,
        alt: "imaikosuke - Personal Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "imaikosuke",
    description: "imaikosuke - Personal Portfolio",
    site: "@imaikosuke_",
    siteId: "1550871744294301701",
    creator: "@imaikosuke_",
    creatorId: "1550871744294301701",
    images: [
      {
        url: `${baseUrl}/ogp.png`,
        alt: "imaikosuke - Personal Portfolio",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: baseUrl,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className="bg-background text-foreground min-h-screen antialiased">
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(0,0,0,0.06),transparent_60%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.08),transparent_60%)]" />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <MusicProvider tracks={music.tracks}>
            <div className="flex min-h-screen flex-col">
              <div className="flex-1">{children}</div>
            </div>
          </MusicProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
