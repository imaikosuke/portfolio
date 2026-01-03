"use client";

import type { BookItem } from "@/lib/site-content";
import Link from "next/link";
import { BookCover } from "@/components/book/BookCover";
import { Marquee } from "@/components/marquee";

export function BookshelfMarquee({ books }: { books: readonly BookItem[] }) {
  return (
    <div className="relative overflow-hidden">
      <div className="from-background pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-linear-to-r to-transparent" />
      <div className="from-background pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-linear-to-l to-transparent" />

      <div className="py-4">
        <Marquee
          items={books}
          getKey={(b) => b.id}
          speedPxPerSec={42}
          pauseOnHover
          trackClassName="gap-4 px-2"
          renderItem={(b, { copy }) => (
            <Link
              href={`/books/${b.id}`}
              className="group block shrink-0"
              aria-label={`Open ${b.title}`}
              aria-hidden={copy === "b"}
              tabIndex={copy === "b" ? -1 : undefined}
            >
              <BookCover
                src={b.coverUrl}
                title={copy === "a" ? b.title : ""}
                className={
                  copy === "a"
                    ? "rounded-none border-0 bg-transparent shadow-none transition-transform group-hover:-translate-y-0.5"
                    : "rounded-none border-0 bg-transparent shadow-none"
                }
                imgClassName="dark:grayscale dark:group-hover:grayscale-0"
              />
            </Link>
          )}
        />
      </div>
    </div>
  );
}
