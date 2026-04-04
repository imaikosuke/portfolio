import type { TimelineItem } from "@/contents";
import { H3 } from "@/components/common/H3";
import { SectionDescription } from "@/components/common/SectionDescription";
import { CalendarDays } from "lucide-react";

export function EngineeringTimeline({
  timeline,
}: {
  timeline: readonly TimelineItem[];
}) {
  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <CalendarDays className="text-muted-foreground size-4" />
          <H3>Timeline</H3>
        </div>
        <SectionDescription>
          Full-time / Internship / Contractor / Student / Industry-Academia
          Collaboration
        </SectionDescription>
      </div>

      <ol className="relative space-y-6">
        <span
          aria-hidden
          className="bg-border absolute top-2 -bottom-2 left-2 w-px"
        />
        {timeline.map((item) => (
          <li key={`${item.period}-${item.org}`} className="relative pl-6">
            <span className="bg-background absolute top-0 left-2 size-4 -translate-x-1/2 rounded-full border md:top-1.5" />
            <div className="min-w-0 md:flex md:items-baseline md:gap-6">
              <div className="text-muted-foreground text-xs md:w-32 md:shrink-0 md:whitespace-nowrap">
                {item.period}
              </div>
              <div className="mt-1 min-w-0 font-medium md:mt-0 md:w-56 md:shrink-0 md:truncate">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-transparent hover:decoration-current"
                >
                  {item.org}
                </a>
              </div>
              <div className="text-muted-foreground mt-1 min-w-0 text-sm md:mt-0 md:flex-1 md:truncate">
                {item.role}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
