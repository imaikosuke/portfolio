import { ThemeToggle } from "@/components/theme-toggle";

export function HeroHeader() {
  return (
    <header className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="bg-foreground text-background grid size-10 place-items-center rounded-xl font-semibold">
          KI
        </div>
        <div className="text-muted-foreground text-sm">portfolio</div>
      </div>
      <ThemeToggle className="text-muted-foreground hover:text-foreground" />
    </header>
  );
}
