// src/app/[locale]/layout.tsx
import { Inter as FontSans } from "next/font/google";
import { notFound } from "next/navigation";
import { ThemeProvider } from "@/components/theme-provider";
import { Navigation } from "@/features/Navigation/Navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";

import "@/app/globals.css";

import { ParticleBackground } from "@/components/animations/ParticleBackground";

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Ensure that the incoming `locale` is valid
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  // メッセージの読み込み (try-catch でエラーハンドリング)
  let messages;
  try {
    const imported = await import(`../../messages/${locale}.json`);
    messages = imported.default as Record<string, string>;
  } catch {
    notFound();
  }

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        {/* パフォーマンス最適化のためのプリロード */}
        <link
          as="image"
          href="/imaikosuke-icon-transparent.png"
          rel="preload"
        />
      </head>
      <body
        className={cn(
          "bg-background min-h-screen font-sans antialiased",
          fontSans.variable,
        )}
        suppressHydrationWarning
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            disableTransitionOnChange
            enableSystem
          >
            {/* 背景にわずかなグラデーションを追加 */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 bg-gradient-to-br from-gray-50 to-gray-300 dark:from-[#090909] dark:to-[#282828]"
            />

            <ParticleBackground />

            <div className="relative z-10 flex min-h-screen">
              {/* Navigation component handles both mobile and desktop */}
              <Navigation />

              {/* Main content area with proper spacing for both mobile and desktop */}
              <main className="flex min-h-screen w-full flex-1 items-center justify-center p-4 lg:pl-72">
                <div className="w-full max-w-6xl">{children}</div>
              </main>
            </div>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
