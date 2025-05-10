// src/features/Navigation/NavigationList.tsx
"use client";

import { Briefcase, Home, Mail, User } from "lucide-react";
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
