import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import Section from "@/components/common/Section";
import ExperienceTimeline from "@/features/Experience/ExperienceTimeline";
import { PageTitle } from "@/components/common/PageTitle"; // Make sure to create this file

export default async function ExperiencePage({
	params,
}: {
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	setRequestLocale(locale);

	const t = await getTranslations("experience");

	return (
		<div className="container px-4 md:px-6 py-12">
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
