import type { BookItem } from "@/lib/site-content";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookDetail } from "@/components/book/BookDetail";
import { Button } from "@/components/ui/button";
import { fetchGoogleBooksByIsbn } from "@/lib/google-books";
import { siteContent } from "@/lib/site-content";
import { ArrowLeft } from "lucide-react";

type PageProps = {
  params: Promise<{ id: string }>;
};

async function resolveBookById(idRaw: string): Promise<BookItem | null> {
  const id = Number(idRaw);
  if (!Number.isFinite(id)) return null;

  const seed = siteContent.lifestyle.books.items.find((b) => b.id === id);
  if (!seed) return null;

  const info = await fetchGoogleBooksByIsbn(seed.isbn);
  return {
    id: seed.id,
    isbn: info.isbn,
    title: info.title,
    author: info.author,
    coverUrl: info.coverUrl,
    googleBooksVolumeId: info.googleBooksVolumeId,
  };
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const book = await resolveBookById(id);
  if (!book) return { title: "Book | imaikosuke" };

  return {
    title: `${book.title} | Books | imaikosuke`,
    description: book.author
      ? `${book.author} — ISBN ${book.isbn}`
      : `ISBN ${book.isbn}`,
  };
}

export default async function BookDetailPage({ params }: PageProps) {
  const { id } = await params;
  const book = await resolveBookById(id);
  if (!book) notFound();

  return (
    <main className="mx-auto w-full max-w-3xl px-6 pb-28">
      <div className="pt-10">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground -ml-2"
        >
          <Link href="/books">
            <ArrowLeft className="mr-1 size-4" />
            Books
          </Link>
        </Button>
      </div>

      <BookDetail book={book} />
    </main>
  );
}
