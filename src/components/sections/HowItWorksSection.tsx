import { MotionReveal } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/SectionHeading";

const STEPS = [
  {
    number: "01",
    title: "Add a Profile",
    description: "Paste a GitHub URL or upload a LinkedIn PDF export.",
  },
  {
    number: "02",
    title: "Review the Data",
    description: "Explore repositories, languages, and career history.",
  },
  {
    number: "03",
    title: "Export or Compare",
    description: "Save the unified report, download a PDF, or compare two profiles.",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionReveal>
          <SectionHeading
            eyebrow="How It Works"
            title="Three straightforward steps."
          />
        </MotionReveal>

        <MotionReveal delay={0.06} className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 transition-transform duration-150 hover:-translate-y-0.5"
            >
              <span className="font-mono text-xs font-semibold tracking-widest text-[var(--accent-text)]">
                {step.number}
              </span>
              <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                {step.description}
              </p>
            </div>
          ))}
        </MotionReveal>
      </div>
    </section>
  );
}
