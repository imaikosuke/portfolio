// src/features/Navigation/NavigationToggleTheme.tsx
"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

interface NavigationToggleThemeProps {
	onClick?: (() => void) | undefined;
}

export function NavigationToggleTheme({ onClick }: NavigationToggleThemeProps) {
	const t = useTranslations("navigation");
	const { theme, setTheme } = useTheme();
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	const toggleTheme = () => {
		setTheme(theme === "dark" ? "light" : "dark");
		if (onClick) onClick();
	};

	return (
		<button
			onClick={toggleTheme}
			className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all relative group text-muted-foreground hover:text-foreground"
		>
			<span className="absolute inset-0 rounded-lg -z-10 transition-colors group-hover:bg-primary/5" />
			{mounted ? (
				theme === "dark" ? (
					<Moon className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
				) : (
					<Sun className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
				)
			) : (
				<div className="h-5 w-5" />
			)}
			<span>{t("theme")}</span>
		</button>
	);
}
