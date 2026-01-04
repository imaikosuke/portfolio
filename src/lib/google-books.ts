import type { BookItem, BookSeed } from "@/lib/site-content";

export type GoogleBooksVolume = {
  id?: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    industryIdentifiers?: Array<{
      type?: string;
      identifier?: string;
    }>;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
  };
};

export type GoogleBooksVolumesResponse = {
  items?: GoogleBooksVolume[];
};

export type BookResolved = {
  isbn: string;
  title: string;
  author: string;
  coverUrl: string;
  googleBooksVolumeId?: string;
};

type NextFetchOptions = RequestInit & {
  next?: { revalidate?: number };
};

const REVALIDATE_WEEK = 60 * 60 * 24 * 7;
const DEFAULT_NEXT: NonNullable<NextFetchOptions["next"]> = {
  // Cache on the server and refresh occasionally; covers/titles rarely change.
  revalidate: REVALIDATE_WEEK,
};

function normalizeIsbn(raw: string): string {
  // keep digits and X/x (ISBN-10 checksum can be X)
  return raw.replace(/[^0-9Xx]/g, "").toUpperCase();
}

function ensureHttps(url: string): string {
  if (url.startsWith("http://"))
    return `https://${url.slice("http://".length)}`;
  return url;
}

function volumeMatchesIsbn(volume: GoogleBooksVolume, isbnNormalized: string) {
  const ids = volume.volumeInfo?.industryIdentifiers ?? [];
  return ids.some((x) => normalizeIsbn(x.identifier ?? "") === isbnNormalized);
}

function pickBestVolume(
  volumes: GoogleBooksVolume[] | undefined,
  isbnNormalized: string,
): GoogleBooksVolume | undefined {
  if (!volumes?.length) return undefined;
  return (
    volumes.find((v) => volumeMatchesIsbn(v, isbnNormalized)) ??
    // fallback to first item (Google often returns exactly 1)
    volumes[0]
  );
}

function placeholderCoverUrl(isbn: string): string {
  const text = encodeURIComponent(`No cover\n${isbn}`);
  return `https://placehold.jp/eeeeee/666666/400x600.png?text=${text}`;
}

function buildFetchOptions(init?: NextFetchOptions): NextFetchOptions {
  if (!init) return { next: DEFAULT_NEXT };
  // If user explicitly opts into fetch cache modes, don't also attach `next.revalidate`.
  if (init.cache) return init;
  return { ...init, next: init.next ?? DEFAULT_NEXT };
}

export async function fetchGoogleBooksByIsbn(
  rawIsbn: string,
  init?: NextFetchOptions,
): Promise<BookResolved> {
  const isbn = normalizeIsbn(rawIsbn);
  const endpoint = `https://www.googleapis.com/books/v1/volumes?q=isbn:${encodeURIComponent(isbn)}`;

  const res = await fetch(endpoint, buildFetchOptions(init));

  if (!res.ok) {
    return {
      isbn,
      title: isbn,
      author: "",
      coverUrl: placeholderCoverUrl(isbn),
    };
  }

  const data = (await res.json()) as GoogleBooksVolumesResponse;
  const best = pickBestVolume(data.items, isbn);
  const info = best?.volumeInfo;
  const title = info?.title?.trim() ?? isbn;
  const author = info?.authors?.join(", ") ?? "";
  const cover =
    info?.imageLinks?.thumbnail ??
    info?.imageLinks?.smallThumbnail ??
    placeholderCoverUrl(isbn);

  return {
    isbn,
    title,
    author,
    coverUrl: ensureHttps(cover),
    googleBooksVolumeId: best?.id,
  };
}

export async function fetchGoogleBooksByIsbns(
  rawIsbns: readonly string[],
  init?: NextFetchOptions,
): Promise<BookResolved[]> {
  return Promise.all(
    rawIsbns.map((isbn) => fetchGoogleBooksByIsbn(isbn, init)),
  );
}

export async function fetchBookItemFromSeed(
  seed: BookSeed,
  init?: NextFetchOptions,
): Promise<BookItem> {
  const info = await fetchGoogleBooksByIsbn(seed.isbn, init);
  return {
    id: seed.id,
    isbn: info.isbn,
    title: info.title,
    author: info.author,
    coverUrl: info.coverUrl,
    googleBooksVolumeId: info.googleBooksVolumeId,
    note: seed.note,
  };
}

export async function fetchBookItemsFromSeeds(
  seeds: readonly BookSeed[],
  init?: NextFetchOptions,
): Promise<BookItem[]> {
  return Promise.all(seeds.map((seed) => fetchBookItemFromSeed(seed, init)));
}
