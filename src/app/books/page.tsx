import type { BookItem } from "@/lib/site-content";
import type { Metadata } from "next";
import { BookShelf } from "@/components/book/BookShelf";
import { BackButton } from "@/components/common/BackButton";
import { SectionDescription } from "@/components/common/SectionDescription";
import { fetchGoogleBooksByIsbn } from "@/lib/google-books";
import { siteContent } from "@/lib/site-content";
import { BookOpen } from "lucide-react";

export const metadata: Metadata = {
  title: "Books | imaikosuke",
  description: "A list of books I've read.",
};

export default async function BooksPage() {
  const booksSeed = siteContent.lifestyle.books;

  const resolved: BookItem[] = await Promise.all(
    booksSeed.items.map(async (b) => {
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
    <main className="mx-auto w-full max-w-6xl px-6 pb-28">
      <div className="pt-10">
        <BackButton href="/#lifestyle" />
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="text-muted-foreground size-4" />
            <h1 className="text-lg font-semibold tracking-tight">
              {booksSeed.title}
            </h1>
          </div>
          <SectionDescription>
            This is a list of books I&apos;ve read.
          </SectionDescription>
        </div>

        <BookShelf books={resolved} />
      </div>
    </main>
  );
}
