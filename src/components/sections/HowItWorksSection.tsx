import { SectionHeading } from "@/components/ui/SectionHeading";

const STEPS = [
  {
    number: "01",
    title: "Enter Profile",
    description:
      "Paste a public GitHub URL or start a consented LinkedIn PDF or manual import.",
  },
  {
    number: "02",
    title: "Analyze Information",
    description:
      "Review repository analytics, language distribution, and normalized career history.",
  },
  {
    number: "03",
    title: "Discover Insights",
    description:
      "Generate evidence-backed AI skill assessments, unified reports, PDFs, and comparisons.",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How ProfileScope Works"
          title="From profile URL to structured clarity."
          description="A transparent three-step workflow built on official APIs and user-consented data."
        />

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6"
            >
              <span className="font-mono text-xs font-semibold tracking-widest text-[var(--accent-text)]">
                {step.number}
              </span>
              <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
