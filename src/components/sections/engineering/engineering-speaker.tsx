import { Mic } from "lucide-react";

export function EngineeringSpeaker({
  speaker,
}: {
  speaker: readonly string[];
}) {
  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center gap-2">
          <Mic className="text-muted-foreground size-4" />
          <h3 className="text-lg font-semibold tracking-tight">Speaker</h3>
        </div>
        <p className="text-muted-foreground mt-1 text-sm">登壇</p>
      </div>
      <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-sm">
        {speaker.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </div>
  );
}
