import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { siteContent } from "@/lib/site-content";

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const bookId = Number(id);
  if (!Number.isFinite(bookId)) notFound();

  const book = siteContent.lifestyle.books.items.find((b) => b.id === bookId);
  if (!book) notFound();

  return (
    <main className="container mx-auto px-4 py-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            {book.title}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">{book.author}</p>
        </div>
        <Link href="/books" className={buttonVariants({ variant: "ghost" })}>
          一覧へ戻る
        </Link>
      </div>

      <section className="mt-8 grid gap-6 sm:grid-cols-[240px_1fr]">
        <div className="bg-muted relative aspect-2/3 w-full overflow-hidden rounded-lg border sm:w-60">
          <Image
            src={book.coverUrl}
            alt={book.title}
            fill
            sizes="240px"
            className="object-cover"
          />
        </div>
        <div className="space-y-3">
          <div className="text-sm font-medium">About</div>
          <p className="text-muted-foreground text-sm leading-relaxed">
            ここに本のメモ/感想/リンクなどを追加予定です。
          </p>
        </div>
      </section>
    </main>
  );
}
