import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { HeartPulse } from "lucide-react";

export function LifestyleHealth({
  health,
}: {
  health: {
    title: string;
    readinessScore: number;
    message: string;
    note?: string;
  };
}) {
  return (
    <div id="health" className="scroll-mt-24 space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <HeartPulse className="text-muted-foreground size-4" />
          <h3 className="text-lg font-semibold tracking-tight">
            {health.title}
          </h3>
        </div>
        <p className="text-muted-foreground mt-1 text-sm">
          API連携を想定したウィジェット
        </p>
      </div>

      <div className="flex items-start justify-between gap-6">
        <div>
          <div className="text-muted-foreground text-sm">Readiness Score</div>
          <div className="mt-1 text-4xl font-semibold">
            {health.readinessScore}
          </div>
          <div className="text-muted-foreground mt-1 text-sm">
            {health.message}
          </div>
        </div>
        <Badge variant="secondary" className="mt-1">
          Oura Ring 4
        </Badge>
      </div>
      <div className="space-y-2">
        <Progress value={health.readinessScore} />
        <div className="text-muted-foreground text-xs">{health.note}</div>
      </div>
    </div>
  );
}
