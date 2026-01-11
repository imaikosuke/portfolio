import type { BookItem, BookSeed } from "@/contents";
import { BookshelfMarquee } from "@/components/bookshelf-marquee";
import { ForwardButton } from "@/components/common/ForwardButton";
import { H3 } from "@/components/common/H3";
import { SectionDescription } from "@/components/common/SectionDescription";
import { fetchGoogleBooksByIsbns } from "@/lib/google-books";
import { BookOpen } from "lucide-react";

export async function LifestyleBookshelf({
  books,
}: {
  books: { title: string; items: readonly BookSeed[]; note?: string };
}) {
  const infos = await fetchGoogleBooksByIsbns(books.items.map((b) => b.isbn));
  const resolved: BookItem[] = books.items.map((b, i) => ({
    id: b.id,
    isbn: infos[i]!.isbn,
    title: infos[i]!.title,
    author: infos[i]!.author,
    coverUrl: infos[i]!.coverUrl,
    googleBooksVolumeId: infos[i]!.googleBooksVolumeId,
    note: b.note,
  }));

  return (
    <div id="books" className="min-w-0 space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <BookOpen className="text-muted-foreground size-4" />
          <H3>{books.title}</H3>
        </div>
        <div className="flex items-center justify-between">
          <SectionDescription>
            This is a list of books I've read.
          </SectionDescription>
          <ForwardButton href="/books" />
        </div>
      </div>
      <BookshelfMarquee books={resolved} />
      <div className="mt-2 flex justify-end">
        <p className="text-muted-foreground text-xs">Powered by Google</p>
      </div>
    </div>
  );
}
