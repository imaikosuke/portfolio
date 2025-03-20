// src/features/Navigation/NavigationList.tsx
"use client";

import { Home, User, Briefcase, Code, Mail } from "lucide-react";
import { NavigationItem } from "./NavigationItem";
import { NavigationToggleTheme } from "./NavigationToggleTheme";
import { NavigationSocialLinks } from "./NavigationSocialLinks";

interface NavigationListProps {
	onItemClick?: (() => void) | undefined;
}

const routes = [
	{
		href: "/",
		label: "Home",
		icon: Home,
	},
	{
		href: "/about",
		label: "About",
		icon: User,
	},
	{
		href: "/experience",
		label: "Experience",
		icon: Briefcase,
	},
	{
		href: "/projects",
		label: "Projects",
		icon: Code,
	},
	{
		href: "/contact",
		label: "Contact",
		icon: Mail,
	},
];

export function NavigationList({ onItemClick }: NavigationListProps) {
	return (
		<div className="flex flex-col space-y-2">
			{/* メインメニュー項目 */}
			{routes.map((route) => (
				<NavigationItem
					key={route.href}
					href={route.href}
					label={route.label}
					icon={route.icon}
					onClick={onItemClick}
				/>
			))}

			{/* セパレーター */}
			<div className="h-px w-full bg-border my-2"></div>

			{/* SNSリンク */}
			<NavigationSocialLinks />

			{/* セパレーター */}
			<div className="h-px w-full bg-border my-2"></div>

			{/* テーマ切り替えボタン */}
			<NavigationToggleTheme onClick={onItemClick} />
		</div>
	);
}
