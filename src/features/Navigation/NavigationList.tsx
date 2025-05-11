// src/features/Navigation/NavigationList.tsx
"use client";

import { Briefcase, Home, Mail, User } from "lucide-react";
import { useTranslations } from "next-intl";

import { NavigationItem } from "./NavigationItem";
import { NavigationSocialLinks } from "./NavigationSocialLinks";
import { NavigationToggleLanguage } from "./NavigationToggleLanguage";
import { NavigationToggleTheme } from "./NavigationToggleTheme";

export function NavigationList() {
  const t = useTranslations("navigation");

  const routes = [
    {
      href: "/",
      icon: Home,
      label: t("home"),
    },
    {
      href: "/about",
      icon: User,
      label: t("about"),
    },
    {
      href: "/experience",
      icon: Briefcase,
      label: t("experience"),
    },
    {
      href: "/contact",
      icon: Mail,
      label: t("contact"),
    },
  ];

  return (
    <div className="flex flex-col space-y-2">
      {/* メインメニュー項目 */}
      {routes.map((route) => (
        <NavigationItem
          href={route.href}
          icon={route.icon}
          key={route.href}
          label={route.label}
        />
      ))}

      {/* セパレーター */}
      <div className="bg-border my-2 h-px w-full"></div>

      {/* SNSリンク */}
      <NavigationSocialLinks />

      {/* セパレーター */}
      <div className="bg-border my-2 h-px w-full"></div>

      {/* 言語切り替えボタン */}
      <NavigationToggleLanguage />

      {/* テーマ切り替えボタン */}
      <NavigationToggleTheme />
    </div>
  );
}
