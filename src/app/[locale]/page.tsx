import { getTranslations, setRequestLocale } from "next-intl/server";
import { TypingAnimation } from "@/components/animations/TypingAnimation";
import { HeroIcon } from "@/features/Hero/HeroIcon";
import { routing } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { GithubIcon, TwitterIcon, LinkedinIcon, InstagramIcon } from "lucide-react";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
	const { locale } = await params;
	setRequestLocale(locale);

	const t = await getTranslations("home");

	const titles = [
		t("titles.softwareEngineer"),
		t("titles.student"),
		t("titles.blogger"),
		t("titles.soloDeveloper"),
	];

	return (
		<div className="flex-grow flex items-center justify-center">
			<div className="container max-w-4xl px-4 md:px-6 pt-16 md:pt-0">
				<div className="flex flex-col md:flex-row items-center gap-12">
					{/* 左側：テキスト情報 */}
					<div className="md:w-1/2 space-y-8">
						<div className="space-y-4">
							<p className="text-primary text-lg font-medium">{t("greeting")}</p>
							<h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
								imaikosuke
							</h1>

							{/* タイピングアニメーション */}
							<div className="h-8">
								<TypingAnimation titles={titles} />
							</div>
						</div>

						{/* 自己紹介文 */}
						<p className="text-muted-foreground text-lg leading-relaxed">
							{t("description")}
						</p>

						{/* ソーシャルリンク */}
						<div className="flex gap-4 pt-4">
							<Button variant="outline" size="icon" asChild>
								<a
									href="https://github.com/imaikosuke"
									target="_blank"
									rel="noopener noreferrer"
								>
									<GithubIcon className="h-5 w-5" />
								</a>
							</Button>
							<Button variant="outline" size="icon" asChild>
								<a
									href="https://twitter.com/imai_code"
									target="_blank"
									rel="noopener noreferrer"
								>
									<TwitterIcon className="h-5 w-5" />
								</a>
							</Button>
							<Button variant="outline" size="icon" asChild>
								<a
									href="https://linkedin.com/in/imaikosuke"
									target="_blank"
									rel="noopener noreferrer"
								>
									<LinkedinIcon className="h-5 w-5" />
								</a>
							</Button>
							<Button variant="outline" size="icon" asChild>
								<a
									href="https://instagram.com/imai_smile_"
									target="_blank"
									rel="noopener noreferrer"
								>
									<InstagramIcon className="h-5 w-5" />
								</a>
							</Button>
						</div>
					</div>

					{/* 右側：画像 */}
					<div className="md:w-1/2 flex justify-center">
						<div className="relative w-72 h-72 md:w-80 md:h-80">
							<HeroIcon
								imageUrl="/imaikosuke-icon-transparent.png"
								alt="Icon of imaikosuke"
							/>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

export function generateStaticParams() {
	return routing.locales.map((locale) => ({ locale }));
}
