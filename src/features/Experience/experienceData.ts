interface Experience {
  date: string;
  description: string;
  imageSrc?: string | undefined;
  organization: string;
  title: string;
}

type TranslationFunction = (key: string) => string;

export function getExperiences(t: TranslationFunction): Experience[] {
  return [
    {
      date: "2025/03 - 2025/04",
      description: t("experiences.mercari_intern.description"),
      imageSrc: "https://placehold.jp/300x150.png",
      organization: t("experiences.mercari_intern.organization"),
      title: t("experiences.mercari_intern.title"),
    },
    {
      date: "2024/12 - 2025/06",
      description: t("experiences.mapbox_collab.description"),
      imageSrc: "https://placehold.jp/300x150.png",
      organization: t("experiences.mapbox_collab.organization"),
      title: t("experiences.mapbox_collab.title"),
    },
    {
      date: "2024/11/30",
      description: t("experiences.gdg_devfest.description"),
      imageSrc: "https://placehold.jp/300x150.png",
      organization: t("experiences.gdg_devfest.organization"),
      title: t("experiences.gdg_devfest.title"),
    },
    {
      date: "2024/11/10",
      description: t("experiences.geekten_final.description"),
      imageSrc: "https://placehold.jp/300x150.png",
      organization: t("experiences.geekten_final.organization"),
      title: t("experiences.geekten_final.title"),
    },
    {
      date: "2024/10 - 2024/11",
      description: t("experiences.kiei.description"),
      imageSrc: "https://placehold.jp/300x150.png",
      organization: t("experiences.kiei.organization"),
      title: t("experiences.kiei.title"),
    },
    {
      date: "2024/09/27 - 2024/09/30",
      description: t("experiences.mercari_hackathon.description"),
      imageSrc: "https://placehold.jp/300x150.png",
      organization: t("experiences.mercari_hackathon.organization"),
      title: t("experiences.mercari_hackathon.title"),
    },
    {
      date: "2024/09",
      description: t("experiences.layerx_intern.description"),
      imageSrc: "https://placehold.jp/300x150.png",
      organization: t("experiences.layerx_intern.organization"),
      title: t("experiences.layerx_intern.title"),
    },
    {
      date: "2024/08/30",
      description: t("experiences.live_excitement_hackathon.description"),
      imageSrc: "https://placehold.jp/300x150.png",
      organization: t("experiences.live_excitement_hackathon.organization"),
      title: t("experiences.live_excitement_hackathon.title"),
    },
    {
      date: "2024/07 - 2024/08",
      description: t("experiences.michibiku.description"),
      imageSrc: "https://placehold.jp/300x150.png",
      organization: t("experiences.michibiku.organization"),
      title: t("experiences.michibiku.title"),
    },
    {
      date: "2024/01 - 2024/02",
      description: t("experiences.nttpc_intern.description"),
      imageSrc: "https://placehold.jp/300x150.png",
      organization: t("experiences.nttpc_intern.organization"),
      title: t("experiences.nttpc_intern.title"),
    },
    {
      date: "2023/08 - 2025/03",
      description: t("experiences.42tokyo.description"),
      imageSrc: "https://placehold.jp/300x150.png",
      organization: t("experiences.42tokyo.organization"),
      title: t("experiences.42tokyo.title"),
    },
    {
      date: "2022/08 - 2023/08",
      description: t("experiences.dip.description"),
      imageSrc: "https://placehold.jp/300x150.png",
      organization: t("experiences.dip.organization"),
      title: t("experiences.dip.title"),
    },
    {
      date: "2022/04 - 2026/03",
      description: t("experiences.iput.description"),
      imageSrc: "https://placehold.jp/300x150.png",
      organization: t("experiences.iput.organization"),
      title: t("experiences.iput.title"),
    },
  ];
}
