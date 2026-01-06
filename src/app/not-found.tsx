import { Puzzle404 } from "@/components/not-found/Puzzle404";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">
        404 - Page not found
      </h1>
      <p className="text-muted-foreground mt-2">Let's solve the puzzle!</p>
      <div className="mt-8">
        <Puzzle404 />
      </div>
    </main>
  );
}
