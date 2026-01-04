import { FloatingDock } from "@/components/floating-dock";
import { HomeOverlays } from "@/components/home-overlays";
import { EngineeringSection } from "@/components/sections/engineering-section";
import { HeroSection } from "@/components/sections/hero-section";
import { LifestyleSection } from "@/components/sections/lifestyle-section";
import { books, engineering, health, identity, music } from "@/contents";

export default function Home() {
  return (
    <>
      <HomeOverlays />
      <main className="mx-auto w-full max-w-3xl px-6 pb-28">
        <HeroSection {...identity} />
        <EngineeringSection {...engineering} />
        <LifestyleSection books={books} health={health} music={music} />
      </main>
      <FloatingDock />
    </>
  );
}
