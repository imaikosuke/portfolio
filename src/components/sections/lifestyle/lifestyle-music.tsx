import type { MusicTrack } from "@/lib/site-content";
import { H3 } from "@/components/common/H3";
import { SectionDescription } from "@/components/common/SectionDescription";
import { MusicPlayer } from "@/components/music-player";
import { Music } from "lucide-react";

export function LifestyleMusic({
  music,
}: {
  music: { title: string; tracks: readonly MusicTrack[] };
}) {
  return (
    <section id="music" className="min-w-0 space-y-4">
      <div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Music className="text-muted-foreground size-4" />
            <H3>{music.title}</H3>
          </div>
        </div>
        <SectionDescription>
          These are songs I created using generative AI.
        </SectionDescription>
      </div>

      <div className="mt-2">
        <MusicPlayer tracks={music.tracks} />
      </div>
    </section>
  );
}
