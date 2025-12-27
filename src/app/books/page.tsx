import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { siteContent } from "@/lib/site-content";

export default function BooksPage() {
  const books = siteContent.lifestyle.books.items.slice(0, 24);

  return (
    <main className="container mx-auto px-4 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Bookshelf</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            マイ・ブックスコレクション。気になる本をクリックして詳細へ。
          </p>
        </div>
        <div>
          <Link href="/" className={buttonVariants({ variant: "ghost" })}>
            ホームへ戻る
          </Link>
        </div>
      </div>

      <section className="mt-8">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {books.map((b) => (
            <Card
              key={b.id}
              className="overflow-hidden rounded-lg border transition-shadow hover:shadow-md"
            >
              <Link href={`/books/${b.id}`} className="block">
                <div className="bg-muted relative h-56 w-full">
                  <Image
                    src={b.coverUrl}
                    alt={b.title}
                    fill
                    sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 20vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-3">
                  <div className="text-sm font-medium">{b.title}</div>
                  <div className="text-muted-foreground mt-1 text-xs">
                    {b.author}
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <Badge variant="outline">📚</Badge>
                    <div className="text-muted-foreground text-xs">
                      Coming soon
                    </div>
                  </div>
                </div>
              </Link>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
