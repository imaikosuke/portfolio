import { PageTitle } from "@/components/common/PageTitle";
import Section from "@/components/common/Section";
import ExperienceTimeline from "@/features/Experience/ExperienceTimeline";
import { routing } from "@/i18n/routing";
import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function ExperiencePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("experience");

  return (
    <div className="container px-4 py-12 md:px-6">
      <PageTitle title={t("title")} />
      <Section title={t("sections.timeline")}>
        <ExperienceTimeline />
      </Section>
    </div>
  );
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}
