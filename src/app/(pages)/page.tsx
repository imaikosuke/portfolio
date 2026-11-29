import { FloatingDock } from "@/components/floating-dock";
// import { HomeOverlays } from "@/components/home-overlays";
import { EngineeringSection } from "@/components/sections/engineering-section";
import { HeroSection } from "@/components/sections/hero-section";
import { LegalSection } from "@/components/sections/legal-section";
import { LifestyleSection } from "@/components/sections/lifestyle-section";
import { TwitterSharePopup } from "@/components/twitter-share-popup";
import { engineering, health, identity, music } from "@/contents";

// import { books } from "@/contents";

export const revalidate = 43200; // 12h

export default async function Home() {
  return (
    <>
      {/* <HomeOverlays /> <- 指示があるまで非表示のまま*/}
      <main className="mx-auto w-full max-w-3xl px-6 pb-28">
        <HeroSection {...identity} />
        <EngineeringSection {...engineering} />
        <LifestyleSection health={health} music={music} />
        <LegalSection />
      </main>
      <FloatingDock />
      <TwitterSharePopup />
    </>
  );
}
