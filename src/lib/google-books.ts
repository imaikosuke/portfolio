import type { BookItem, BookSeed } from "@/contents";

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

function normalizeExternalIsbnIdentifier(raw: string): string {
  return raw.replace(/[^0-9Xx]/g, "").toUpperCase();
}

function ensureHttps(url: string): string {
  if (url.startsWith("http://"))
    return `https://${url.slice("http://".length)}`;
  return url;
}

function volumeMatchesIsbn(volume: GoogleBooksVolume, isbnNormalized: string) {
  const ids = volume.volumeInfo?.industryIdentifiers ?? [];
  return ids.some(
    (x) =>
      normalizeExternalIsbnIdentifier(x.identifier ?? "") === isbnNormalized,
  );
}

function pickBestVolume(
  volumes: GoogleBooksVolume[] | undefined,
  isbnNormalized: string,
): GoogleBooksVolume | undefined {
  if (!volumes?.length) return undefined;
  return (
    volumes.find((v) => volumeMatchesIsbn(v, isbnNormalized)) ?? volumes[0]
  );
}

function placeholderCoverUrl(_isbn: string): string {
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
  <rect width="100%" height="100%" fill="#cccccc" />
  <text x="50%" y="50%" fill="#666666" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif" font-size="28" text-anchor="middle">No cover</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Fetches a book from Google Books by ISBN.
 * Assumes the ISBN argument is already normalized.
 * Uses `cache: "force-cache"` for stable book metadata.
 */
export async function fetchGoogleBooksByIsbn(
  isbn: string,
): Promise<BookResolved> {
  const endpoint = `https://www.googleapis.com/books/v1/volumes?q=isbn:${encodeURIComponent(isbn)}`;

  const res = await fetch(endpoint, { cache: "force-cache" });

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

/** Fetches books from Google Books by ISBNs (in parallel). */
export async function fetchGoogleBooksByIsbns(
  isbns: readonly string[],
): Promise<BookResolved[]> {
  return Promise.all(isbns.map((isbn) => fetchGoogleBooksByIsbn(isbn)));
}

/** Creates a `BookItem` by resolving a `BookSeed` via Google Books. */
export async function fetchBookItemFromSeed(seed: BookSeed): Promise<BookItem> {
  const info = await fetchGoogleBooksByIsbn(seed.isbn);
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

/** Creates `BookItem`s by resolving `BookSeed`s via Google Books (in parallel). */
export async function fetchBookItemsFromSeeds(
  seeds: readonly BookSeed[],
): Promise<BookItem[]> {
  return Promise.all(seeds.map((seed) => fetchBookItemFromSeed(seed)));
}
