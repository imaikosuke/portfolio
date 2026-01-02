import type { BookItem } from "@/lib/site-content";
import Image from "next/image";
import { SectionDescription } from "@/components/common/SectionDescription";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink, Hash, User } from "lucide-react";

function googleBooksUrl(book: BookItem): string {
  if (book.googleBooksVolumeId) {
    return `https://books.google.com/books?id=${encodeURIComponent(book.googleBooksVolumeId)}`;
  }
  return `https://books.google.com/books?vid=ISBN${encodeURIComponent(book.isbn)}`;
}

export function BookDetail({ book }: { book: BookItem }) {
  return (
    <div className="mt-6 space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">{book.title}</h1>
        <SectionDescription>
          {book.author ? book.author : "Unknown author"}
        </SectionDescription>
      </div>

      <Card className="py-0">
        <CardContent className="p-0">
          <div className="grid gap-0 sm:grid-cols-[160px_1fr]">
            <div className="bg-muted relative h-56 w-full overflow-hidden border-b sm:h-full sm:border-r sm:border-b-0">
              <Image
                src={book.coverUrl}
                alt={book.title}
                fill
                sizes="(max-width: 640px) 100vw, 160px"
                className="object-cover filter transition duration-150 dark:grayscale"
              />
            </div>
            <div className="space-y-4 p-5">
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="gap-1">
                  <Hash className="size-3.5" /> ISBN {book.isbn}
                </Badge>
                {book.author ? (
                  <Badge variant="secondary" className="gap-1">
                    <User className="size-3.5" /> {book.author}
                  </Badge>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline">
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
        </CardContent>
      </Card>
    </div>
  );
}
