// src/features/Navigation/NavigationSocialLinks.tsx
"use client";

import { Github, Instagram, Linkedin, Twitter } from "lucide-react";
import Link from "next/link";

interface SocialLink {
	href: string;
	icon: React.ElementType;
	label: string;
}

const socialLinks: SocialLink[] = [
	{
		href: "https://twitter.com/imai_code",
		icon: Twitter,
		label: "X (Twitter)",
	},
	{
		href: "https://github.com/imaikosuke",
		icon: Github,
		label: "GitHub",
	},
	{
		href: "https://linkedin.com/in/imaikosuke",
		icon: Linkedin,
		label: "LinkedIn",
	},
	{
		href: "https://instagram.com/imai_smile_",
		icon: Instagram,
		label: "Instagram",
	},
];

export function NavigationSocialLinks() {
	return (
		<>
			{socialLinks.map((link) => {
				const Icon = link.icon;
				return (
					<Link
						className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all relative group text-muted-foreground hover:text-foreground"
						href={link.href}
						key={link.label}
						rel="noopener noreferrer"
						target="_blank"
					>
						<span className="absolute inset-0 rounded-lg -z-10 transition-colors group-hover:bg-primary/5" />
						<Icon className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
						<span>{link.label}</span>
					</Link>
				);
			})}
		</>
	);
}
