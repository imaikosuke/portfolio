import type { SocialLink } from "@/lib/site-content";
import { HeroHeader } from "@/components/sections/hero/hero-header";
import { HeroProfile } from "@/components/sections/hero/hero-profile";
import { HeroScrollCta } from "@/components/sections/hero/hero-scroll-cta";

export function HeroSection({
  name,
  headline,
  tagline,
  location,
  birthDateISO,
  avatarSrc,
  socials,
}: {
  name: string;
  headline: string;
  tagline: string;
  location: string;
  birthDateISO: string;
  avatarSrc: string;
  socials: SocialLink[];
}) {
  return (
    <section
      id="identity"
      className="flex min-h-screen scroll-mt-24 flex-col py-12"
    >
      <HeroHeader />
      <HeroProfile
        name={name}
        headline={headline}
        tagline={tagline}
        location={location}
        birthDateISO={birthDateISO}
        avatarSrc={avatarSrc}
        socials={socials}
      />
      <HeroScrollCta href="#engineering" />
    </section>
  );
}
