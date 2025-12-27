import { Trophy } from "lucide-react";

export function EngineeringHackathon({
  hackathon,
}: {
  hackathon: readonly string[];
}) {
  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center gap-2">
          <Trophy className="text-muted-foreground size-4" />
          <h3 className="text-lg font-semibold tracking-tight">Hackathon</h3>
        </div>
        <p className="text-muted-foreground mt-1 text-sm">参加履歴</p>
      </div>
      <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-sm">
        {hackathon.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
    </div>
  );
}
