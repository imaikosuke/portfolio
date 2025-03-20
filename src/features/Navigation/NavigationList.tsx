// src/features/Navigation/NavigationList.tsx
"use client";

import { Home, User, Briefcase, Code, Mail } from "lucide-react";
import { NavigationItem } from "./NavigationItem";
import { NavigationToggleTheme } from "./NavigationToggleTheme";
import { NavigationSocialLinks } from "./NavigationSocialLinks";
import { NavigationToggleLanguage } from "./NavigationToggleLanguage";
import { useTranslations } from "next-intl";

export function NavigationList() {
	const t = useTranslations("navigation");

	const routes = [
		{
			href: "/",
			label: t("home"),
			icon: Home,
		},
		{
			href: "/about",
			label: t("about"),
			icon: User,
		},
		{
			href: "/experience",
			label: t("experience"),
			icon: Briefcase,
		},
		{
			href: "/projects",
			label: t("projects"),
			icon: Code,
		},
		{
			href: "/contact",
			label: t("contact"),
			icon: Mail,
		},
	];

	return (
		<div className="flex flex-col space-y-2">
			{/* メインメニュー項目 */}
			{routes.map((route) => (
				<NavigationItem
					key={route.href}
					href={route.href}
					label={route.label}
					icon={route.icon}
				/>
			))}

			{/* セパレーター */}
			<div className="h-px w-full bg-border my-2"></div>

			{/* SNSリンク */}
			<NavigationSocialLinks />

			{/* セパレーター */}
			<div className="h-px w-full bg-border my-2"></div>

			{/* 言語切り替えボタン */}
			<NavigationToggleLanguage />

			{/* テーマ切り替えボタン */}
			<NavigationToggleTheme />
		</div>
	);
}
