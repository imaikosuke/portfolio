import type {
  HackathonItem,
  ProjectItem,
  SpeakerItem,
  TimelineItem,
} from "@/lib/site-content";
import { EngineeringHackathon } from "@/components/sections/engineering/engineering-hackathon";
import { EngineeringProjects } from "@/components/sections/engineering/engineering-projects";
import { EngineeringSpeaker } from "@/components/sections/engineering/engineering-speaker";
import { EngineeringTimeline } from "@/components/sections/engineering/engineering-timeline";
import { Sparkles } from "lucide-react";

export function EngineeringSection({
  timeline,
  projects,
  hackathon,
  speaker,
}: {
  timeline: readonly TimelineItem[];
  projects: readonly ProjectItem[];
  hackathon: readonly HackathonItem[];
  speaker: readonly SpeakerItem[];
}) {
  return (
    <section id="engineering" className="scroll-mt-24 pt-16">
      <div className="flex items-center gap-2">
        <Sparkles className="text-muted-foreground size-4" />
        <h2 className="text-2xl font-semibold tracking-tight">Engineering</h2>
      </div>
      <p className="text-muted-foreground mt-2 text-sm">
        Timeline / Hackathon / Speaker / Projects
      </p>

      <div className="mt-10 grid gap-10">
        <EngineeringTimeline timeline={timeline} />

        <div className="grid gap-10">
          <EngineeringHackathon hackathon={hackathon} />
          <EngineeringSpeaker speaker={speaker} />
        </div>

        <EngineeringProjects projects={projects} />
      </div>
    </section>
  );
}
