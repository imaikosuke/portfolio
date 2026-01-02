import type { BookItem, MusicTrack } from "@/lib/site-content";
import { SectionDescription } from "@/components/common/SectionDescription";
import { LifestyleBookshelf } from "@/components/sections/lifestyle/lifestyle-bookshelf";
import { LifestyleHealth } from "@/components/sections/lifestyle/lifestyle-health";
import { LifestyleMusic } from "@/components/sections/lifestyle/lifestyle-music";
import { Coffee } from "lucide-react";

export function LifestyleSection({
  books,
  health,
  music,
}: {
  books: { title: string; items: readonly BookItem[]; note?: string };
  health: {
    title: string;
    readinessScore: number;
  };
  music: { title: string; tracks: readonly MusicTrack[] };
}) {
  return (
    <section id="lifestyle" className="pt-16">
      <div className="flex items-center gap-2">
        <Coffee className="text-muted-foreground size-4" />
        <h2 className="text-2xl font-semibold tracking-tight">Lifestyle</h2>
      </div>
      <SectionDescription>Music / Bookshelf / Health</SectionDescription>
      <div className="mt-10 grid gap-10">
        <LifestyleMusic music={music} />
        <LifestyleBookshelf books={books} />
        <LifestyleHealth health={health} />
      </div>
    </section>
  );
}
