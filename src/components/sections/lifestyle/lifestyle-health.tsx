import { Suspense } from "react";
import { AnimatedNumber } from "@/components/common/AnimatedNumber";
import { H3 } from "@/components/common/H3";
import { SectionDescription } from "@/components/common/SectionDescription";
import { fetchDailyReadiness } from "@/lib/oura";
import { HeartPulse } from "lucide-react";

import { HeartPulseLine } from "./health/HeartPulseLine";

async function OuraScoreValue() {
  const { score } = await fetchDailyReadiness();
  return score !== null ? <AnimatedNumber value={score} /> : "--";
}

export function LifestyleHealth({
  health,
}: {
  health: {
    title: string;
  };
}) {
  return (
    <div id="health" className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <HeartPulse className="text-muted-foreground size-4" />
          <H3>{health.title}</H3>
        </div>
        <SectionDescription>
          Today's my Readiness Score measured by Oura Ring 4
        </SectionDescription>
      </div>

      <div className="relative flex flex-col items-center overflow-hidden py-8">
        <HeartPulseLine className="absolute inset-0 -z-10 h-full w-full opacity-50" />
        <div className="relative">
          <span className="from-foreground to-muted bg-linear-to-b bg-clip-text text-8xl font-bold tracking-tight text-transparent">
            <Suspense fallback="--">
              <OuraScoreValue />
            </Suspense>
          </span>
        </div>
        <span className="text-muted-foreground mt-1 text-lg font-medium tracking-wide">
          / 100
        </span>
      </div>

      <p className="text-muted-foreground text-center text-sm">
        The Readiness Score reflects my overall daily recovery and physical
        condition, on a scale from 0 to 100.
      </p>
    </div>
  );
}
