import type { SpeakerItem } from "@/lib/site-content";
import { SectionDescription } from "@/components/common/SectionDescription";
import { Mic } from "lucide-react";

export function EngineeringSpeaker({
  speaker,
}: {
  speaker: readonly SpeakerItem[];
}) {
  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center gap-2">
          <Mic className="text-muted-foreground size-4" />
          <h3 className="text-lg font-semibold tracking-tight">Speaker</h3>
        </div>
        <SectionDescription>Speaking engagements</SectionDescription>
      </div>
      <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-sm">
        {speaker.map((s) => (
          <li key={`${s.date}-${s.name}`}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              {s.name}
            </a>
            <span className="text-muted-foreground"> — {s.date}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
