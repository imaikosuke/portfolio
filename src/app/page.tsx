import { FloatingDock } from "@/components/floating-dock";
import { HomeOverlays } from "@/components/home-overlays";
import { EngineeringSection } from "@/components/sections/engineering-section";
import { HeroSection } from "@/components/sections/hero-section";
import { LifestyleSection } from "@/components/sections/lifestyle-section";
import { siteContent } from "@/lib/site-content";

export default function Home() {
  return (
    <>
      <HomeOverlays />
      <main className="mx-auto w-full max-w-3xl px-6 pb-28">
        <HeroSection {...siteContent.identity} />
        <EngineeringSection {...siteContent.engineering} />
        <LifestyleSection
          books={siteContent.lifestyle.books}
          health={siteContent.lifestyle.health}
          music={siteContent.lifestyle.music}
        />
      </main>
      <FloatingDock />
    </>
  );
}
