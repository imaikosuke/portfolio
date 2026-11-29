import Link from "next/link";
import { Separator } from "@/components/ui/separator";

export function LegalSection() {
  return (
    <section id="legal" className="pt-16 pb-8">
      <Separator className="mb-8 opacity-40" />
      <div className="text-muted-foreground/50 flex flex-col items-center justify-between gap-y-4 px-2 text-[0.625rem] tracking-widest uppercase sm:flex-row">
        <p>© 2026 Kosuke Imai</p>
        <div className="flex items-center gap-x-6">
          <Link
            href="/privacy"
            className="hover:text-foreground group relative py-1 transition-colors"
          >
            Privacy Policy
            <span className="bg-foreground/20 absolute bottom-0 left-0 h-px w-0 transition-all duration-300 group-hover:w-full" />
          </Link>
          <Link
            href="/terms"
            className="hover:text-foreground group relative py-1 transition-colors"
          >
            Terms of Service
            <span className="bg-foreground/20 absolute bottom-0 left-0 h-px w-0 transition-all duration-300 group-hover:w-full" />
          </Link>
        </div>
      </div>
    </section>
  );
}
