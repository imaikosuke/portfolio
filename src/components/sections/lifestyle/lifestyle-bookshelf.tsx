import type { BookItem, BookSeed } from "@/lib/site-content";
import { BookshelfMarquee } from "@/components/bookshelf-marquee";
import { SectionDescription } from "@/components/common/SectionDescription";
import { SeeMoreButton } from "@/components/common/SeeMoreButton";
import { fetchGoogleBooksByIsbn } from "@/lib/google-books";
import { BookOpen } from "lucide-react";

export async function LifestyleBookshelf({
  books,
}: {
  books: { title: string; items: readonly BookSeed[]; note?: string };
}) {
  const resolved: BookItem[] = await Promise.all(
    books.items.map(async (b) => {
      const info = await fetchGoogleBooksByIsbn(b.isbn);
      return {
        id: b.id,
        isbn: info.isbn,
        title: info.title,
        author: info.author,
        coverUrl: info.coverUrl,
        googleBooksVolumeId: info.googleBooksVolumeId,
      };
    }),
  );

  return (
    <div id="books" className="min-w-0 space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <BookOpen className="text-muted-foreground size-4" />
          <h3 className="text-lg font-semibold tracking-tight">
            {books.title}
          </h3>
        </div>
        <div className="flex items-center justify-between">
          <SectionDescription>
            This is a list of books I've read.
          </SectionDescription>
          <SeeMoreButton href="/books" />
        </div>
      </div>
      <BookshelfMarquee books={resolved} />
    </div>
  );
}
