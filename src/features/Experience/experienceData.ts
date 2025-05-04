import { ExperienceType } from "./ExperienceItem";

interface Experience {
	title: string;
	organization: string;
	date: string;
	type: ExperienceType;
	description: string;
}

export function getExperiences(t: any): Experience[] {
	return [
		{
			title: t("experiences.iput.title"),
			organization: t("experiences.iput.organization"),
			date: "2022/04 - 2026/03",
			type: "education",
			description: t("experiences.iput.description"),
		},
		{
			title: t("experiences.dip.title"),
			organization: t("experiences.dip.organization"),
			date: "2022/08 - 2023/08",
			type: "work",
			description: t("experiences.dip.description"),
		},
		{
			title: t("experiences.42tokyo.title"),
			organization: t("experiences.42tokyo.organization"),
			date: "2023/08 - 2025/03",
			type: "education",
			description: t("experiences.42tokyo.description"),
		},
		{
			title: t("experiences.nttpc_intern.title"),
			organization: t("experiences.nttpc_intern.organization"),
			date: "2024/01 - 2024/02",
			type: "internship",
			description: t("experiences.nttpc_intern.description"),
		},
		{
			title: t("experiences.michibiku.title"),
			organization: t("experiences.michibiku.organization"),
			date: "2024/07 - 2024/08",
			type: "work",
			description: t("experiences.michibiku.description"),
		},
		{
			title: t("experiences.live_excitement_hackathon.title"),
			organization: t("experiences.live_excitement_hackathon.organization"),
			date: "2024/08/30",
			type: "hackathon",
			description: t("experiences.live_excitement_hackathon.description"),
		},
		{
			title: t("experiences.layerx_intern.title"),
			organization: t("experiences.layerx_intern.organization"),
			date: "2024/09",
			type: "internship",
			description: t("experiences.layerx_intern.description"),
		},
		{
			title: t("experiences.mercari_hackathon.title"),
			organization: t("experiences.mercari_hackathon.organization"),
			date: "2024/09/27 - 2024/09/30",
			type: "hackathon",
			description: t("experiences.mercari_hackathon.description"),
		},
		{
			title: t("experiences.kiei.title"),
			organization: t("experiences.kiei.organization"),
			date: "2024/10 - 2024/11",
			type: "work",
			description: t("experiences.kiei.description"),
		},
		{
			title: t("experiences.geekten_final.title"),
			organization: t("experiences.geekten_final.organization"),
			date: "2024/11/10",
			type: "hackathon",
			description: t("experiences.geekten_final.description"),
		},
		{
			title: t("experiences.gdg_devfest.title"),
			organization: t("experiences.gdg_devfest.organization"),
			date: "2024/11/30",
			type: "talk",
			description: t("experiences.gdg_devfest.description"),
		},
		{
			title: t("experiences.mapbox_collab.title"),
			organization: t("experiences.mapbox_collab.organization"),
			date: "2024/12 - 2025/06",
			type: "education",
			description: t("experiences.mapbox_collab.description"),
		},
		{
			title: t("experiences.mercari_intern.title"),
			organization: t("experiences.mercari_intern.organization"),
			date: "2025/03 - 2025/04",
			type: "internship",
			description: t("experiences.mercari_intern.description"),
		},
	];
}
