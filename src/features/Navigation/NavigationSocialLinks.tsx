// src/features/Navigation/NavigationSocialLinks.tsx
"use client";

import { Github, Instagram, Linkedin, Twitter } from "lucide-react";
import Link from "next/link";

interface SocialLink {
	href: string;
	label: string;
	icon: React.ElementType;
}

const socialLinks: SocialLink[] = [
	{
		href: "https://twitter.com/imai_code",
		label: "X (Twitter)",
		icon: Twitter,
	},
	{
		href: "https://github.com/imaikosuke",
		label: "GitHub",
		icon: Github,
	},
	{
		href: "https://linkedin.com/in/imaikosuke",
		label: "LinkedIn",
		icon: Linkedin,
	},
	{
		href: "https://instagram.com/imai_smile_",
		label: "Instagram",
		icon: Instagram,
	},
];

export function NavigationSocialLinks() {
	return (
		<>
			{socialLinks.map((link) => {
				const Icon = link.icon;
				return (
					<Link
						key={link.label}
						href={link.href}
						target="_blank"
						rel="noopener noreferrer"
						className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all relative group text-muted-foreground hover:text-foreground"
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
