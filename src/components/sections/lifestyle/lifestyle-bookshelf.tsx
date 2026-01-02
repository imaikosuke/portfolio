import type { BookItem } from "@/lib/site-content";
import Link from "next/link";
import { BookshelfMarquee } from "@/components/bookshelf-marquee";
import { SectionDescription } from "@/components/common/SectionDescription";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";

export function LifestyleBookshelf({
  books,
}: {
  books: { title: string; items: readonly BookItem[]; note?: string };
}) {
  return (
    <div id="books" className="min-w-0 space-y-4">
      <div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="text-muted-foreground size-4" />
            <h3 className="text-lg font-semibold tracking-tight">
              {books.title}
            </h3>
          </div>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground"
          >
            <Link href="/books">See more</Link>
          </Button>
        </div>
        <SectionDescription>
          This is a list of books I've read.
        </SectionDescription>
      </div>
      <BookshelfMarquee books={books.items} />
    </div>
  );
}
