import type { Metadata } from "next";

import "./globals.css";

import { MusicProvider } from "@/components/music-provider";
import { SiteFooter } from "@/components/site-footer";
import { ThemeProvider } from "@/components/theme-provider";
import { siteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "imaikosuke",
  description:
    "A personal portfolio built with Next.js + Tailwind, designed around modern Bento Grids.",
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
          <MusicProvider tracks={siteContent.lifestyle.music.tracks}>
            <div className="flex min-h-screen flex-col">
              <div className="flex-1">{children}</div>
              <SiteFooter />
            </div>
          </MusicProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
