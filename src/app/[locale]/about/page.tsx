import Image from "next/image";
import Section from "@/components/common/Section";
import { Badge } from "@/components/ui/badge";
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

  // Programming Languages
  const languages = ["TypeScript", "JavaScript", "Python", "Go", "Java", "SQL"];

  // Frameworks & Libraries
  const frameworks = [
    "React",
    "Next.js",
    "Node.js",
    "Express",
    "Django",
    "Spring Boot",
    "TailwindCSS",
  ];

  // Tools & Development Environment
  const tools = [
    "Git",
    "Docker",
    "AWS",
    "Firebase",
    "VS Code",
    "GitHub Actions",
    "Figma",
  ];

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

      {/* Skills */}
      <Section title={t("sections.skills")}>
        {/* Programming Languages */}
        <div className="mb-6">
          <h3 className="mb-2 text-lg font-semibold">
            {t("skills.languages")}
          </h3>
          <div className="flex flex-wrap">
            {languages.map((lang) => (
              <Badge className="mr-2 mb-2" key={lang} variant="secondary">
                {lang}
              </Badge>
            ))}
          </div>
        </div>

        {/* Frameworks & Libraries */}
        <div className="mb-6">
          <h3 className="mb-2 text-lg font-semibold">
            {t("skills.frameworks")}
          </h3>
          <div className="flex flex-wrap">
            {frameworks.map((framework) => (
              <Badge className="mr-2 mb-2" key={framework} variant="secondary">
                {framework}
              </Badge>
            ))}
          </div>
        </div>

        {/* Tools & Development Environment */}
        <div>
          <h3 className="mb-2 text-lg font-semibold">{t("skills.tools")}</h3>
          <div className="flex flex-wrap">
            {tools.map((tool) => (
              <Badge className="mr-2 mb-2" key={tool} variant="secondary">
                {tool}
              </Badge>
            ))}
          </div>
        </div>
      </Section>

      {/* Hobbies */}
      <Section title={t("sections.hobbies")}>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {/* Poker */}
          <div className="bg-card rounded-lg p-6 shadow-sm">
            <h3 className="mb-2 text-lg font-semibold">
              {t("hobbies.poker.title")}
            </h3>
            <p className="text-muted-foreground">
              {t("hobbies.poker.description")}
            </p>
          </div>

          {/* Rubik's Cube */}
          <div className="bg-card rounded-lg p-6 shadow-sm">
            <h3 className="mb-2 text-lg font-semibold">
              {t("hobbies.rubik.title")}
            </h3>
            <p className="text-muted-foreground">
              {t("hobbies.rubik.description")}
            </p>
          </div>
        </div>
      </Section>
    </div>
  );
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}
