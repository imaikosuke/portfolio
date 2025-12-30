"use client";

import type { BookItem } from "@/lib/site-content";
import Image from "next/image";
import Link from "next/link";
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
              <div
                className={
                  copy === "a"
                    ? "bg-muted relative h-28 w-20 overflow-hidden rounded-md border shadow-sm transition-transform group-hover:-translate-y-0.5 group-hover:shadow-md sm:h-32 sm:w-24"
                    : "bg-muted relative h-28 w-20 overflow-hidden rounded-md border shadow-sm sm:h-32 sm:w-24"
                }
              >
                <Image
                  src={b.coverUrl}
                  alt={copy === "a" ? b.title : ""}
                  fill
                  sizes="96px"
                  className="object-cover filter transition duration-150 dark:grayscale dark:group-hover:grayscale-0"
                />
              </div>
            </Link>
          )}
        />
      </div>
    </div>
  );
}
