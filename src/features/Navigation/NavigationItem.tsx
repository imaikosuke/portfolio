// src/features/Navigation/NavigationItem.tsx
"use client";

import Link from "next/link";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";

interface NavigationItemProps {
	href: string;
	label: string;
	icon: LucideIcon;
	onClick?: (() => void) | undefined;
}

export function NavigationItem({
	href,
	label,
	icon: Icon,
	onClick,
}: NavigationItemProps) {
	const pathname = usePathname();
	const isActive = pathname === href;

	return (
		<Link
			href={href}
			className={cn(
				"flex items-center gap-3 px-4 py-3 rounded-lg transition-all relative",
				"group",
				isActive
					? "text-primary font-medium"
					: "text-muted-foreground hover:text-foreground",
			)}
			onClick={onClick as React.MouseEventHandler<HTMLAnchorElement>}
		>
			<span
				className={cn(
					"absolute inset-0 rounded-lg -z-10 transition-colors",
					isActive ? "bg-primary/10" : "group-hover:bg-primary/5",
				)}
			/>
			<Icon
				className={cn(
					"h-5 w-5 transition-colors",
					isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
				)}
			/>
			<span>{label}</span>
		</Link>
	);
}
