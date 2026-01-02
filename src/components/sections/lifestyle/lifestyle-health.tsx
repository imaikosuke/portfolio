import { SectionDescription } from "@/components/common/SectionDescription";
// import { Progress } from "@/components/ui/progress";
import { HeartPulse } from "lucide-react";

export function LifestyleHealth({
  health,
}: {
  health: {
    title: string;
    readinessScore: number;
  };
}) {
  return (
    <div id="health" className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <HeartPulse className="text-muted-foreground size-4" />
          <h3 className="text-lg font-semibold tracking-tight">
            {health.title}
          </h3>
        </div>
        <SectionDescription>
          My health status measured by Oura Ring 4
        </SectionDescription>
      </div>

      {/* <div>
        <div className="text-muted-foreground text-sm">Readiness Score</div>
        <div className="mt-1 text-4xl font-semibold">
          {health.readinessScore}
        </div>
      </div>
      <div className="space-y-2">
        <Progress value={health.readinessScore} />
      </div> */}
      <div className="text-muted-foreground">comming soon...</div>
    </div>
  );
}
