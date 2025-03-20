import { routing } from "@/i18n/routing";
import { setRequestLocale } from "next-intl/server";

export default async function About({
	params,
}: {
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	setRequestLocale(locale);
	return <div>About: {locale}</div>;
}

export function generateStaticParams() {
	return routing.locales.map((locale) => ({ locale }));
}
