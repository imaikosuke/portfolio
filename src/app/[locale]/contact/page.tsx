import { routing } from "@/i18n/routing";
import { getTranslations, setRequestLocale } from "next-intl/server";

import ContactForm from "@/features/Contact/ContactForm";
import Section from "@/components/common/Section";
import { PageTitle } from "@/components/common/PageTitle";

export default async function ContactPage({
	params,
}: {
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	setRequestLocale(locale);

	const t = await getTranslations("contact");

	return (
		<main className="container mx-auto px-4 py-12">
			<PageTitle title={t("title")} />

			<Section>
				<div className="max-w-2xl mx-auto">
					<p className="text-lg mb-8 text-center">{t("description")}</p>

					<ContactForm />
				</div>
			</Section>
		</main>
	);
}

export function generateStaticParams() {
	return routing.locales.map((locale) => ({ locale }));
}
