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

function resolveSeedById(idRaw: string) {
  const id = Number(idRaw);
  if (!Number.isFinite(id)) return null;
  return siteContent.lifestyle.books.items.find((b) => b.id === id) ?? null;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return siteContent.lifestyle.books.items.map((b) => ({ id: String(b.id) }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const seed = resolveSeedById(id);
  if (!seed) return { title: "Book | imaikosuke" };
  const info = await fetchGoogleBooksByIsbn(seed.isbn, {
    cache: "force-cache",
  });

  return {
    title: `${info.title} | Books | imaikosuke`,
    description: info.author || info.title,
  };
}

export default async function BookDetailPage({ params }: PageProps) {
  const { id } = await params;
  const seed = resolveSeedById(id);
  if (!seed) notFound();
  const info = await fetchGoogleBooksByIsbn(seed.isbn, {
    cache: "force-cache",
  });

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-28">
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

      <BookDetail
        book={{
          id: seed.id,
          isbn: info.isbn,
          title: info.title,
          author: info.author,
          coverUrl: info.coverUrl,
          googleBooksVolumeId: info.googleBooksVolumeId,
          note: seed.note,
        }}
      />
    </main>
  );
}
