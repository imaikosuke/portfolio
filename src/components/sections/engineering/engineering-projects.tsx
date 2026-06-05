import type { ProjectItem } from "@/contents";
import { H3 } from "@/components/common/H3";
import { SectionDescription } from "@/components/common/SectionDescription";
import { GithubIcon } from "@/components/social-icon";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BriefcaseBusiness, Globe } from "lucide-react";

function isGithubHref(href: string) {
  return href.includes("github.com");
}

export function EngineeringProjects({
  projects,
}: {
  projects: readonly ProjectItem[];
}) {
  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <BriefcaseBusiness className="text-muted-foreground size-4" />
          <H3>Projects</H3>
        </div>
        <SectionDescription>Web / Obsidian Plugin / CLI</SectionDescription>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {projects.map((p) => {
          const inner = (
            <Card className="h-full">
              <CardHeader className="px-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <CardTitle className="truncate text-base">
                      {p.title}
                    </CardTitle>
                    <CardDescription className="truncate">
                      {p.subtitle}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.href ? (
                      // When the whole card is a link, avoid nested anchors:
                      <span className="text-muted-foreground hover:text-foreground">
                        {isGithubHref(p.href) ? (
                          <GithubIcon className="size-4" />
                        ) : (
                          <Globe className="size-4" />
                        )}
                      </span>
                    ) : (
                      <Badge variant="outline" className="shrink-0">
                        Private
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-4">
                <p className="text-muted-foreground mb-3 text-sm">
                  {p.description}
                </p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <Badge
                      key={t}
                      variant="secondary"
                      className="px-2 py-1 text-xs"
                    >
                      {t}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          );

          return p.href ? (
            <a
              key={p.title}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${p.title}`}
              className="block transform-gpu py-4 transition-transform hover:scale-[1.01] hover:shadow-lg"
            >
              {inner}
            </a>
          ) : (
            <div
              key={p.title}
              className="transform-gpu py-4 transition-transform hover:scale-[1.01] hover:shadow-lg"
            >
              {inner}
            </div>
          );
        })}
      </div>
    </div>
  );
}
