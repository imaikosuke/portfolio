"use client";

import type { BookItem } from "@/lib/site-content";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { ArrowUpDown, LayoutGrid, List, Search } from "lucide-react";

type SortKey = "added" | "title" | "author";
type ViewMode = "grid" | "list";

function normalize(s: string) {
  return s.trim().toLowerCase();
}

function sortBooks(books: readonly BookItem[], sort: SortKey): BookItem[] {
  const arr = [...books];
  if (sort === "added") return arr.sort((a, b) => a.id - b.id);
  if (sort === "title")
    return arr.sort((a, b) => a.title.localeCompare(b.title));
  return arr.sort((a, b) => a.author.localeCompare(b.author));
}

function useDebounce<T>(value: T, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debouncedValue;
}

export function BookShelf({ books }: { books: readonly BookItem[] }) {
  const [rawQuery, setRawQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("added");
  const [view, setView] = useState<ViewMode>("grid");
  const debouncedQuery = useDebounce(rawQuery, 500);

  const filtered = useMemo(() => {
    const q = normalize(debouncedQuery);
    const base = sortBooks(books, sort);
    if (!q) return base;
    return base.filter((b) => {
      const haystack = normalize(`${b.title} ${b.author} ${b.isbn}`);
      return haystack.includes(q);
    });
  }, [books, debouncedQuery, sort]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl flex-1">
          <div className="flex items-center gap-2">
            <div className="text-muted-foreground relative w-full">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                value={rawQuery}
                onChange={(e) => setRawQuery(e.target.value)}
                placeholder="Search by title, author, ISBN…"
                className="w-full pl-9"
                aria-label="Search books"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
          <Badge variant="secondary" className="h-9 px-3 text-xs">
            {filtered.length} / {books.length}
          </Badge>

          <div className="flex items-center gap-2">
            <ToggleGroup
              type="single"
              value={sort}
              onValueChange={(v) => {
                if (!v) return;
                setSort(v as SortKey);
              }}
              variant="outline"
              size="sm"
              aria-label="Sort"
            >
              <ToggleGroupItem value="added" aria-label="Sort by added order">
                <ArrowUpDown className="mr-1 size-4" />
                Added
              </ToggleGroupItem>
              <ToggleGroupItem value="title" aria-label="Sort by title">
                Title
              </ToggleGroupItem>
              <ToggleGroupItem value="author" aria-label="Sort by author">
                Author
              </ToggleGroupItem>
            </ToggleGroup>

            <ToggleGroup
              type="single"
              value={view}
              onValueChange={(v) => {
                if (!v) return;
                setView(v as ViewMode);
              }}
              variant="outline"
              size="sm"
              aria-label="View mode"
            >
              <ToggleGroupItem value="grid" aria-label="Grid view">
                <LayoutGrid className="size-4" />
              </ToggleGroupItem>
              <ToggleGroupItem value="list" aria-label="List view">
                <List className="size-4" />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-muted/30 rounded-xl border p-8 text-center">
          <p className="text-sm font-medium">No matches</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Try a different keyword.
          </p>
          <Button
            variant="ghost"
            className="mt-4"
            onClick={() => setRawQuery("")}
          >
            Clear search
          </Button>
        </div>
      ) : view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((b) => (
            <Link
              key={b.id}
              href={`/books/${b.id}`}
              className="group block"
              aria-label={`Open ${b.title}`}
            >
              <Card className="transform-gpu overflow-hidden py-0 transition-transform hover:scale-[1.01] hover:shadow-lg">
                <CardContent className="p-0">
                  <div className="flex">
                    <div className="bg-muted relative h-32 w-24 shrink-0 overflow-hidden border-r">
                      <Image
                        src={b.coverUrl}
                        alt={b.title}
                        fill
                        sizes="96px"
                        className="object-cover filter transition duration-150"
                      />
                    </div>
                    <div className="min-w-0 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="line-clamp-2 text-sm leading-snug font-semibold">
                            {b.title}
                          </p>
                          <p className="text-muted-foreground mt-1 line-clamp-1 text-sm">
                            {b.author || "—"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <ItemGroup className="gap-2">
          {filtered.map((b) => (
            <Item key={b.id} variant="outline" size="sm" className="p-0">
              <Link
                href={`/books/${b.id}`}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-4 py-3",
                  "hover:bg-accent/40 transition-colors",
                )}
              >
                <ItemMedia variant="image" className="bg-muted size-10 border">
                  <Image
                    src={b.coverUrl}
                    alt={b.title}
                    width={40}
                    height={40}
                    className="object-cover"
                  />
                </ItemMedia>
                <ItemContent className="min-w-0">
                  <ItemTitle className="w-full min-w-0">
                    <span className="truncate">
                      {b.title}
                      {b.author && (
                        <span className="text-muted-foreground">
                          {" "}
                          · {b.author}
                        </span>
                      )}
                    </span>
                  </ItemTitle>
                </ItemContent>
                <ItemActions className="shrink-0" />
              </Link>
            </Item>
          ))}
        </ItemGroup>
      )}
    </div>
  );
}
