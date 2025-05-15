import Image from "next/image";
import PlayingCardsFanAnimation from "@/components/animations/PlayingCardsAnimation";
import RubiksCube from "@/components/animations/RubiksCube";
import Section from "@/components/common/Section";
import SkillList from "@/features/Skill/SkillList";
import { routing } from "@/i18n/routing";
import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("about");

  return (
    <div className="container px-4 py-12 md:px-6">
      <h1 className="mb-8 text-4xl font-bold">{t("title")}</h1>

      {/* Basic Profile */}
      <Section title={t("sections.basicProfile")}>
        <div className="flex flex-col items-center gap-8 md:flex-row md:items-start">
          {/* Profile Image */}
          <div className="border-primary/20 relative h-48 w-48 overflow-hidden rounded-xl border-2">
            <Image
              alt="Kosuke Imai"
              className="object-cover"
              fill
              priority
              src="/imaikosuke.jpg"
            />
          </div>

          {/* Profile Information */}
          <div className="flex-1">
            <h3 className="mb-2 text-xl font-semibold">{t("profile.name")}</h3>
            <ul className="text-muted-foreground space-y-2">
              <li>
                <span className="font-medium">{t("profile.age")}:</span> 22
              </li>
              <li>
                <span className="font-medium">{t("profile.birthday")}:</span>{" "}
                2004/02/25
              </li>
              <li>
                <span className="font-medium">{t("profile.university")}:</span>{" "}
                {t("profile.universityName")}
              </li>
              <li>
                <span className="font-medium">{t("profile.location")}:</span>{" "}
                {t("profile.locationValue")}
              </li>
            </ul>
          </div>
        </div>
      </Section>

      {/* Why I became an engineer */}
      <Section title={t("sections.whyEngineer")}>
        <p className="text-muted-foreground text-lg leading-relaxed">
          {t("engineer.story")}
        </p>
      </Section>

      {/* Technology */}
      <Section title={t("sections.technology")}>
        <SkillList />
      </Section>

      {/* Hobby */}
      <Section title={t("sections.hobby")}>
        {/* Poker */}
        <div className="flex flex-col gap-8 md:flex-row md:items-center">
          <div className="flex-1">
            <h3 className="mb-2 text-xl font-semibold">
              {t("hobbies.poker.title")}
            </h3>
            <p className="text-muted-foreground">
              {t("hobbies.poker.description")}
            </p>
          </div>
          <div className="flex-1">
            <PlayingCardsFanAnimation />
          </div>
        </div>
      </Section>

      {/* Skill */}
      <Section title={t("sections.skill")}>
        {/* Rubik's Cube */}
        <div className="flex flex-col gap-8 md:flex-row md:items-center">
          <div className="flex-1">
            <h3 className="mb-2 text-xl font-semibold">
              {t("hobbies.rubik.title")}
            </h3>
            <p className="text-muted-foreground">
              {t("hobbies.rubik.description")}
            </p>
          </div>
          <div className="h-[300px] flex-1">
            <RubiksCube />
          </div>
        </div>
      </Section>
    </div>
  );
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}
