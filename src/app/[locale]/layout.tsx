// src/app/[locale]/layout.tsx の最適化版
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Navigation } from "@/features/Navigation/Navigation";
import { Inter as FontSans } from "next/font/google";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/theme-provider";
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
		messages = (await import(`../../messages/${locale}.json`)).default;
	} catch {
		notFound();
	}

	return (
		<html lang={locale} suppressHydrationWarning>
			<head>
				{/* パフォーマンス最適化のためのプリロード */}
				<link rel="preload" href="/imaikosuke-icon-transparent.png" as="image" />
			</head>
			<body
				className={cn(
					"min-h-screen bg-background font-sans antialiased",
					fontSans.variable,
				)}
				suppressHydrationWarning
			>
				<NextIntlClientProvider locale={locale} messages={messages}>
					<ThemeProvider
						attribute="class"
						defaultTheme="system"
						enableSystem
						disableTransitionOnChange
					>
						{/* 背景にわずかなグラデーションを追加 */}
						<div
							className="fixed inset-0 bg-gradient-to-br from-gray-50 to-gray-400 dark:from-[#040107] dark:to-[#040109] pointer-events-none"
							aria-hidden="true"
						/>

						<ParticleBackground />

						<div className="flex min-h-screen relative z-10">
							<aside className="w-64 fixed h-full">
								<Navigation />
							</aside>
							<main className="flex-1 ml-64 flex items-center justify-center min-h-screen">
								{children}
							</main>
						</div>
					</ThemeProvider>
				</NextIntlClientProvider>
			</body>
		</html>
	);
}
