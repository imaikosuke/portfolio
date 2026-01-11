import type { Metadata } from "next";
import { BackButton } from "@/components/common/BackButton";
import { ForwardButton } from "@/components/common/ForwardButton";
import { Scale, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | imaikosuke",
  description: "Privacy policy for imaikosuke's portfolio site.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 pb-28">
      <div className="flex items-center justify-between pt-10">
        <BackButton href="/#legal" />
        <ForwardButton href="/terms" icon={Scale}>
          Terms of Service
        </ForwardButton>
      </div>

      <div className="mt-6 space-y-8">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-muted-foreground size-4" />
            <h1 className="text-lg font-semibold tracking-tight">
              Privacy Policy
            </h1>
          </div>
        </div>

        <section className="text-muted-foreground space-y-4 text-sm leading-relaxed">
          <p>
            This website is a personal portfolio developed by imaikosuke. I am
            committed to protecting your privacy and being transparent about how
            this site operates.
          </p>

          <div className="space-y-2">
            <h2 className="text-foreground font-medium">Data Usage</h2>
            <p>
              This site utilizes the <strong>Oura API</strong> to display the
              developer's own daily physical condition score. This data is
              fetched and displayed for informational purposes related to the
              developer's activities and health status.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-foreground font-medium">Visitor Information</h2>
            <p>
              <strong>
                I do not collect, store, or share any personal information from
                site visitors.
              </strong>
            </p>
            <p>
              This site does not use cookies for tracking purposes, nor does it
              maintain any database of visitor information. Any interaction you
              have with the site remains anonymous.
            </p>
          </div>

          <div className="border-border border-t pt-4">
            <p>Last updated: January 11, 2026</p>
          </div>
        </section>
      </div>
    </main>
  );
}
