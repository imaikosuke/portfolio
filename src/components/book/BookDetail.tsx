import type { BookItem } from "@/lib/site-content";
import { BookCover } from "@/components/book/BookCover";
import { SectionDescription } from "@/components/common/SectionDescription";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

function googleBooksUrl(book: BookItem): string {
  if (book.googleBooksVolumeId) {
    return `https://books.google.com/books?id=${encodeURIComponent(book.googleBooksVolumeId)}`;
  }
  return `https://books.google.com/books?vid=ISBN${encodeURIComponent(book.isbn)}`;
}

export function BookDetail({ book }: { book: BookItem }) {
  return (
    <div className="mt-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-balance sm:text-2xl">
          {book.title}
        </h1>
        <SectionDescription>
          {book.author ? book.author : "Unknown author"}
        </SectionDescription>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr] lg:items-stretch">
        <div className="lg:self-stretch">
          <div className="space-y-4 lg:sticky lg:top-24">
            <BookCover
              src={book.coverUrl}
              title={book.title}
              sizeClasses="h-72 w-full sm:h-80 lg:h-[360px]"
              backgroundClassName="bg-transparent"
              className="overflow-hidden rounded-xl border-0 shadow-none"
              fit="contain"
            />

            <div className="flex flex-col gap-2">
              <Button asChild>
                <a
                  href={googleBooksUrl(book)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="mr-2 size-4" />
                  Open in Google Books
                </a>
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-3 lg:self-stretch">
          <p className="text-foreground/90 text-sm leading-relaxed whitespace-pre-wrap sm:text-base">
            {book.note?.trim() ? book.note : "—"}
          </p>
        </div>
      </div>
    </div>
  );
}
