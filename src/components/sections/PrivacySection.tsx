import { ShieldCheck } from "lucide-react";
import { MotionReveal } from "@/components/ui/MotionPrimitives";

const PRINCIPLES = [
  "Only public GitHub data and user-consented imports are processed.",
  "Private profile pages are never scraped.",
  "AI assessments are always separated from source facts.",
  "Missing fields stay empty instead of being guessed.",
];

export function PrivacySection() {
  return (
    <section
      id="about"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <MotionReveal className="lg:col-span-5">
            <p className="mb-2 font-mono text-xs font-medium tracking-[0.14em] text-[var(--accent-text)] uppercase">
              Privacy &amp; Trust
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Clear sources. Honest limits.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Every report shows where each detail came from and what was
              unavailable.
            </p>
          </MotionReveal>

          <MotionReveal delay={0.08} className="lg:col-span-7">
            <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {PRINCIPLES.map((principle) => (
                <div
                  key={principle}
                  className="flex items-start gap-3 px-5 py-3.5"
                >
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                  <p className="text-sm text-[var(--text-primary)]">
                    {principle}
                  </p>
                </div>
              ))}
            </div>
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}
