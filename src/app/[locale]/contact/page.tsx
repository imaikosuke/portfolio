import { routing } from "@/i18n/routing";
import { setRequestLocale } from "next-intl/server";

export default async function Contact({
	params,
}: {
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	setRequestLocale(locale);
	return <div>Contact: {locale}</div>;
}

export function generateStaticParams() {
	return routing.locales.map((locale) => ({ locale }));
}
