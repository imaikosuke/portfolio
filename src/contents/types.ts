export type SocialLabel =
  | "X"
  | "GitHub"
  | "LinkedIn"
  | "Instagram"
  | "note"
  | "Suno";

export type SocialLink = {
  label: SocialLabel;
  href: string;
};

export type TimelineItem = {
  period: string;
  org: string;
  role: string;
  url: string;
};

export type ProjectItem = {
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  href?: string;
};

export type MusicTrack = {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  src?: string;
  coverUrl?: string;
  embedUrl?: string;
  license?: string;
};

export type BookSeed = {
  id: number;
  isbn: string;
  note: string;
};

export type BookItem = {
  id: number;
  isbn: string;
  title: string;
  author: string;
  coverUrl: string;
  googleBooksVolumeId?: string;
  note: string;
};

export type HackathonItem = {
  date: string;
  name: string;
  url: string;
};

export type SpeakerItem = {
  date: string;
  name: string;
  url: string;
};
