import type { Metadata } from "next";
import { BackButton } from "@/components/common/BackButton";
import { ForwardButton } from "@/components/common/ForwardButton";
import { Scale, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service | imaikosuke",
  description: "Terms of service for imaikosuke's portfolio site.",
};

export default function TermsOfServicePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 pb-28">
      <div className="flex items-center justify-between pt-10">
        <BackButton href="/#legal" />
        <ForwardButton href="/privacy" icon={ShieldCheck}>
          Privacy Policy
        </ForwardButton>
      </div>

      <div className="mt-6 space-y-8">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="text-muted-foreground size-4" />
            <h1 className="text-lg font-semibold tracking-tight">
              Terms of Service
            </h1>
          </div>
        </div>

        <section className="text-muted-foreground space-y-4 text-sm leading-relaxed">
          <p>
            Welcome to the personal portfolio website of imaikosuke. By
            accessing this website, you agree to comply with and be bound by the
            following terms and conditions of use.
          </p>

          <div className="space-y-2">
            <h2 className="text-foreground font-medium">Disclaimer</h2>
            <p>
              The content on this website is for informational purposes only.
              While I strive to keep the information up to date and correct, I
              make no representations or warranties of any kind, express or
              implied, about the completeness, accuracy, reliability,
              suitability, or availability with respect to the website or the
              information, products, services, or related graphics contained on
              the website for any purpose.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-foreground font-medium">
              Intellectual Property
            </h2>
            <p>
              Unless otherwise stated, all materials on this website, including
              but not limited to text, images, and code, are the intellectual
              property of imaikosuke. Rights to data provided through external
              APIs (Oura and Google Books) belong to their respective providers.
              You may not reproduce, distribute, or transmit any content without
              prior written permission, except for personal, non-commercial use.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-foreground font-medium">Governing Law</h2>
            <p>
              Your use of this website and any dispute arising out of such use
              of the website is subject to the laws of Japan.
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
