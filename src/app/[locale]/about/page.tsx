import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { routing } from "@/i18n/routing";
import { Badge } from "@/components/ui/badge";
import Section from "@/components/common/Section";

export default async function AboutPage({
	params,
}: {
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	setRequestLocale(locale);

	const t = await getTranslations("about");

	// Programming Languages
	const languages = ["TypeScript", "JavaScript", "Python", "Go", "Java", "SQL"];

	// Frameworks & Libraries
	const frameworks = [
		"React",
		"Next.js",
		"Node.js",
		"Express",
		"Django",
		"Spring Boot",
		"TailwindCSS",
	];

	// Tools & Development Environment
	const tools = [
		"Git",
		"Docker",
		"AWS",
		"Firebase",
		"VS Code",
		"GitHub Actions",
		"Figma",
	];

	return (
		<div className="container max-w-4xl px-4 md:px-6 py-12">
			<h1 className="text-4xl font-bold mb-8">{t("title")}</h1>

			{/* Basic Profile */}
			<Section title={t("sections.basicProfile")}>
				<div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
					{/* Profile Image */}
					<div className="w-48 h-48 relative rounded-xl overflow-hidden border-2 border-primary/20">
						<Image
							src="https://placehold.jp/150x150.png"
							alt="Kosuke Imai"
							fill
							className="object-cover"
							priority
						/>
					</div>

					{/* Profile Information */}
					<div className="flex-1">
						<h3 className="text-xl font-semibold mb-2">{t("profile.name")}</h3>
						<ul className="space-y-2 text-muted-foreground">
							<li>
								<span className="font-medium">{t("profile.age")}:</span> 22
							</li>
							<li>
								<span className="font-medium">{t("profile.birthday")}:</span> 2004/02/25
							</li>
							<li>
								<span className="font-medium">{t("profile.university")}:</span>{" "}
								{t("profile.universityName")}
							</li>
							<li>
								<span className="font-medium">{t("profile.location")}:</span>{" "}
								{t("profile.locationValue")}
							</li>
						</ul>
					</div>
				</div>
			</Section>

			{/* Why I became an engineer */}
			<Section title={t("sections.whyEngineer")}>
				<p className="text-lg text-muted-foreground leading-relaxed">
					{t("engineer.story")}
				</p>
			</Section>

			{/* Skills */}
			<Section title={t("sections.skills")}>
				{/* Programming Languages */}
				<div className="mb-6">
					<h3 className="text-lg font-semibold mb-2">{t("skills.languages")}</h3>
					<div className="flex flex-wrap">
						{languages.map((lang) => (
							<Badge key={lang} variant="secondary" className="mr-2 mb-2">
								{lang}
							</Badge>
						))}
					</div>
				</div>

				{/* Frameworks & Libraries */}
				<div className="mb-6">
					<h3 className="text-lg font-semibold mb-2">{t("skills.frameworks")}</h3>
					<div className="flex flex-wrap">
						{frameworks.map((framework) => (
							<Badge key={framework} variant="secondary" className="mr-2 mb-2">
								{framework}
							</Badge>
						))}
					</div>
				</div>

				{/* Tools & Development Environment */}
				<div>
					<h3 className="text-lg font-semibold mb-2">{t("skills.tools")}</h3>
					<div className="flex flex-wrap">
						{tools.map((tool) => (
							<Badge key={tool} variant="secondary" className="mr-2 mb-2">
								{tool}
							</Badge>
						))}
					</div>
				</div>
			</Section>

			{/* Hobbies */}
			<Section title={t("sections.hobbies")}>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
					{/* Poker */}
					<div className="bg-card p-6 rounded-lg shadow-sm">
						<h3 className="text-lg font-semibold mb-2">{t("hobbies.poker.title")}</h3>
						<p className="text-muted-foreground">{t("hobbies.poker.description")}</p>
					</div>

					{/* Rubik's Cube */}
					<div className="bg-card p-6 rounded-lg shadow-sm">
						<h3 className="text-lg font-semibold mb-2">{t("hobbies.rubik.title")}</h3>
						<p className="text-muted-foreground">{t("hobbies.rubik.description")}</p>
					</div>
				</div>
			</Section>
		</div>
	);
}

export function generateStaticParams() {
	return routing.locales.map((locale) => ({ locale }));
}
