"use client";

import * as React from "react";
import { HangingBulbOverlay } from "@/components/hanging-bulb-overlay";
import { cn } from "@/lib/utils";
import * as SwitchPrimitive from "@radix-ui/react-switch";

const STORAGE_KEY = "portfolio.bulbPowered";

function readStoredPowered() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw == null) return true;
    return raw === "1" || raw === "true";
  } catch {
    return true;
  }
}

function writeStoredPowered(value: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    // no-op
  }
}

function BulbPowerSwitch({
  checked,
  onCheckedChange,
  "aria-label": ariaLabel,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  "aria-label"?: string;
}) {
  return (
    <SwitchPrimitive.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      aria-label={ariaLabel}
      className={cn(
        // Physical rocker switch vibe
        "group relative inline-flex h-10 w-17 shrink-0 cursor-pointer items-center rounded-xl border shadow-sm transition outline-none",
        "bg-background/50 supports-backdrop-filter:bg-background/35 backdrop-blur",
        "border-foreground/10",
        "focus-visible:ring-ring/50 focus-visible:ring-4 focus-visible:ring-offset-0",
        "data-[state=unchecked]:shadow-[inset_0_1px_0_rgba(255,255,255,.10)]",
        "data-[state=checked]:border-amber-200/30 data-[state=checked]:bg-amber-500/12 data-[state=checked]:shadow-[0_0_0_1px_rgba(251,191,36,.20),0_18px_50px_-22px_rgba(251,191,36,.75),inset_0_1px_0_rgba(255,255,255,.14)]",
      )}
    >
      {/* Warm indicator LED */}
      <span
        aria-hidden
        className={cn(
          "absolute top-1/2 left-2 size-1.5 -translate-y-1/2 rounded-full",
          "bg-foreground/15",
          "group-data-[state=checked]:bg-amber-200 group-data-[state=checked]:shadow-[0_0_0_2px_rgba(251,191,36,.18),0_0_18px_rgba(251,191,36,.75)]",
        )}
      />

      <SwitchPrimitive.Thumb
        className={cn(
          // Rocker paddle
          "relative block h-8 w-[2.1rem] rounded-lg transition-transform",
          "shadow-[0_8px_18px_-14px_rgba(0,0,0,.70),inset_0_1px_0_rgba(255,255,255,.16)]",
          "from-foreground/15 to-foreground/5 bg-linear-to-b",
          "data-[state=checked]:translate-x-[2.05rem] data-[state=unchecked]:translate-x-1",
          "before:absolute before:inset-0 before:rounded-lg before:shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)] before:content-['']",
          "after:bg-foreground/18 after:absolute after:top-1.5 after:left-1/2 after:h-1 after:w-4 after:-translate-x-1/2 after:rounded-full after:content-['']",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export function HomeOverlays() {
  const [mounted, setMounted] = React.useState(false);
  const [powered, setPowered] = React.useState(true); // デフォルトでON

  React.useEffect(() => {
    setMounted(true);
    setPowered(readStoredPowered());
  }, []);

  React.useEffect(() => {
    if (!mounted) return;
    writeStoredPowered(powered);
  }, [mounted, powered]);

  return (
    <div className="hidden md:block">
      <HangingBulbOverlay powered={powered} />
      <div className="pointer-events-auto fixed bottom-4 left-4 z-60">
        <div className="bg-background/70 supports-backdrop-filter:bg-background/50 flex items-center rounded-2xl border p-3 shadow-lg backdrop-blur">
          <BulbPowerSwitch
            checked={powered}
            onCheckedChange={(v) => setPowered(Boolean(v))}
            aria-label="Toggle bulb power"
          />
        </div>
      </div>
    </div>
  );
}
