import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export function HeroHeader() {
  return (
    <header className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-3">
          <span
            className="relative inline-flex items-center justify-center"
            aria-hidden="true"
          >
            {/* soft radial halo */}
            <span
              className="absolute block rounded-full"
              style={{
                width: "1.25rem",
                height: "1.25rem",
                background:
                  "radial-gradient(circle, rgba(34,197,94,0.9) 0%, rgba(34,197,94,0.35) 40%, rgba(34,197,94,0.08) 70%, rgba(34,197,94,0) 100%)",
              }}
            />
            {/* expanding waves using Tailwind's animate-ping (two layers for stagger) */}
            <span
              className="absolute inline-flex animate-ping rounded-full bg-green-400 opacity-40"
              style={{
                width: "1.25rem",
                height: "1.25rem",
                animationDuration: "1.6s",
              }}
            />
            <span
              className="absolute inline-flex animate-ping rounded-full bg-green-400 opacity-30"
              style={{
                width: "1.75rem",
                height: "1.75rem",
                animationDuration: "1.8s",
                animationDelay: "0.6s",
              }}
            />
            {/* core dot */}
            <span className="relative block h-2 w-2 rounded-full bg-green-500 ring-2 ring-green-300" />
          </span>
          <div className="text-muted-foreground text-sm font-semibold">
            <Link href="/" className="hover:underline">
              imaikosuke.dev
            </Link>
          </div>
        </div>
      </div>
      <ThemeToggle className="text-muted-foreground hover:text-foreground" />
    </header>
  );
}
