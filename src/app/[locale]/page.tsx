import { TypingAnimation } from "@/components/animations/TypingAnimation";
import { Button } from "@/components/ui/button";
import { HeroIcon } from "@/features/Hero/HeroIcon";
import { routing } from "@/i18n/routing";
import {
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
  TwitterIcon,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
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
    <div className="flex flex-grow items-center justify-center">
      <div className="container px-4 pt-16 md:px-6 md:pt-0">
        <div className="flex flex-col items-center gap-12 md:flex-row">
          {/* 左側：テキスト情報 */}
          <div className="space-y-8 md:w-1/2">
            <div className="space-y-4">
              <p className="text-primary text-lg font-medium">
                {t("greeting")}
              </p>
              <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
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
              <Button asChild size="icon" variant="outline">
                <a
                  href="https://github.com/imaikosuke"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <GithubIcon className="h-5 w-5" />
                </a>
              </Button>
              <Button asChild size="icon" variant="outline">
                <a
                  href="https://twitter.com/imaikosuke_"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <TwitterIcon className="h-5 w-5" />
                </a>
              </Button>
              <Button asChild size="icon" variant="outline">
                <a
                  href="https://linkedin.com/in/imaikosuke"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <LinkedinIcon className="h-5 w-5" />
                </a>
              </Button>
              <Button asChild size="icon" variant="outline">
                <a
                  href="https://instagram.com/imai_smile_"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <InstagramIcon className="h-5 w-5" />
                </a>
              </Button>
            </div>
          </div>

          {/* 右側：画像 */}
          <div className="flex justify-center md:w-1/2">
            <div className="relative h-80 w-80 md:h-96 md:w-96">
              <HeroIcon
                alt="Icon of imaikosuke"
                imageUrl="/imaikosuke-icon-transparent.png"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
