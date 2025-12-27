import type { ProjectItem } from "@/lib/site-content";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BriefcaseBusiness } from "lucide-react";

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
          <h3 className="text-lg font-semibold tracking-tight">Projects</h3>
        </div>
        <p className="text-muted-foreground mt-1 text-sm">
          Web / Obsidian Plugin / CLI
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {projects.map((p) => (
          <Card key={p.title} className="py-4">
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
                <Badge variant="outline" className="shrink-0">
                  📂
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="px-4">
              <p className="text-muted-foreground text-sm">{p.description}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {p.tags.map((t) => (
                  <Badge key={t} variant="secondary">
                    {t}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
