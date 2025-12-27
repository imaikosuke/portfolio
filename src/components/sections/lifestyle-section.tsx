import type { BookItem } from "@/lib/site-content";
import { LifestyleBookshelf } from "@/components/sections/lifestyle/lifestyle-bookshelf";
import { LifestyleHealth } from "@/components/sections/lifestyle/lifestyle-health";
import { HeartPulse } from "lucide-react";

export function LifestyleSection({
  books,
  health,
}: {
  books: { title: string; items: readonly BookItem[]; note?: string };
  health: {
    title: string;
    readinessScore: number;
    message: string;
    note?: string;
  };
}) {
  return (
    <section id="lifestyle" className="scroll-mt-24 pt-16">
      <div className="flex items-center gap-2">
        <HeartPulse className="text-muted-foreground size-4" />
        <h2 className="text-2xl font-semibold tracking-tight">Lifestyle</h2>
      </div>
      <p className="text-muted-foreground mt-2 text-sm">Bookshelf / Health</p>

      <div className="mt-10 grid gap-10">
        <LifestyleBookshelf books={books} />
        <LifestyleHealth health={health} />
      </div>
    </section>
  );
}
