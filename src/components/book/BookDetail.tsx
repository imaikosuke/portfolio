import type { BookItem } from "@/contents";
import { BookCover } from "@/components/book/BookCover";
import { SectionDescription } from "@/components/common/SectionDescription";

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
          <a
            href={googleBooksUrl(book)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${book.title} in Google Books`}
            className="block transition-opacity hover:opacity-80"
          >
            <BookCover
              src={book.coverUrl}
              title={book.title}
              sizeClasses="h-72 w-full sm:h-80 lg:h-[320px]"
              backgroundClassName="bg-transparent"
              fit="contain"
            />
          </a>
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
