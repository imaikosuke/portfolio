import { Button } from "@/components/ui/button";
import { ArrowDown } from "lucide-react";

export function HeroScrollCta({ href = "#engineering" }: { href?: string }) {
  return (
    <div className="pt-12 pb-12">
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="text-muted-foreground hover:text-foreground mx-auto flex w-fit gap-2"
      >
        <a href={href}>
          <ArrowDown className="size-4 motion-safe:animate-bounce" />
          Scroll to Explore
        </a>
      </Button>
    </div>
  );
}
