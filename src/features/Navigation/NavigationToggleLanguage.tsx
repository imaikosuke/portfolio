// src/features/Navigation/NavigationToggleLanguage.tsx
"use client";

import { Globe } from "lucide-react";
import { useLocale } from "next-intl";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

export function NavigationToggleLanguage() {
	const t = useTranslations("navigation");
	const locale = useLocale();
	const router = useRouter();
	const pathname = usePathname();

	const toggleLanguage = () => {
		const newLocale = locale === "en" ? "ja" : "en";
		router.replace(pathname, { locale: newLocale });
	};

	return (
		<button
			className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all relative group text-muted-foreground hover:text-foreground"
			onClick={toggleLanguage}
		>
			<span className="absolute inset-0 rounded-lg -z-10 transition-colors group-hover:bg-primary/5" />
			<Globe className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
			<span>{t("language")}</span>
		</button>
	);
}
