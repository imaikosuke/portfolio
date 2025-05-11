// src/features/Navigation/NavigationToggleLanguage.tsx
"use client";

import { usePathname, useRouter } from "@/i18n/navigation";
import { Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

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
      className="group text-muted-foreground hover:text-foreground relative flex items-center gap-3 rounded-lg px-4 py-3 transition-all"
      onClick={toggleLanguage}
    >
      <span className="group-hover:bg-primary/5 absolute inset-0 -z-10 rounded-lg transition-colors" />
      <Globe className="text-muted-foreground group-hover:text-foreground h-5 w-5" />
      <span>{t("language")}</span>
    </button>
  );
}
