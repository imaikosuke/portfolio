import type { Metadata } from "next";

import "./globals.css";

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
    <html lang="ja">
      <body className="bg-background text-foreground min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
