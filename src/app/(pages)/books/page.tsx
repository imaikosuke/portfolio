import { notFound } from "next/navigation";

// import type { Metadata } from "next";
// import { BookShelf } from "@/components/book/BookShelf";
// import { BackButton } from "@/components/common/BackButton";
// import { SectionDescription } from "@/components/common/SectionDescription";
// import { books } from "@/contents";
// import { fetchBookItemsFromSeeds } from "@/lib/google-books";
// import { BookOpen } from "lucide-react";

// export const metadata: Metadata = {
//   title: "Books | imaikosuke",
//   description: "A list of books I've read.",
// };

export default async function BooksPage() {
  notFound();

  // const booksResolved = await fetchBookItemsFromSeeds(books.items);
  //
  // return (
  //   <main className="mx-auto w-full max-w-6xl px-6 pb-28">
  //     <div className="pt-10">
  //       <BackButton href="/#lifestyle" />
  //     </div>
  //
  //     <div className="mt-6 space-y-4">
  //       <div>
  //         <div className="flex items-center gap-2">
  //           <BookOpen className="text-muted-foreground size-4" />
  //           <h1 className="text-lg font-semibold tracking-tight">
  //             {books.title}
  //           </h1>
  //         </div>
  //         <SectionDescription>
  //           This is a list of books I&apos;ve read.
  //         </SectionDescription>
  //       </div>
  //
  //       <BookShelf books={booksResolved} />
  //       <div className="mt-2 flex justify-center">
  //         <p className="text-muted-foreground text-xs">Powered by Google</p>
  //       </div>
  //     </div>
  //   </main>
  // );
}
