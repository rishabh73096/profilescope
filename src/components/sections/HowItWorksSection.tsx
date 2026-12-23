import { SectionHeading } from "@/components/ui/SectionHeading";

const STEPS = [
  {
    number: "01",
    title: "Enter Profile",
    description: "Paste a LinkedIn or GitHub URL.",
  },
  {
    number: "02",
    title: "Analyze Information",
    description: "Explore available profile and project information.",
  },
  {
    number: "03",
    title: "Discover Insights",
    description: "Understand skills, experience, and technical strengths.",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-b border-white/[0.06] bg-[#080B12] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Workflow"
          title="From profile URL to structured clarity."
          description="A streamlined three-step workflow designed for speed and accuracy."
        />

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <div
              key={step.number}
              className="relative rounded-2xl border border-white/[0.08] bg-[#111827]/60 p-7"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold tracking-widest text-[#3B82F6]">
                  {step.number}
                </span>
                {index < STEPS.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="hidden h-px w-12 bg-white/[0.1] md:block"
                  />
                ) : null}
              </div>

              <h3 className="mt-5 text-lg font-semibold text-[#F8FAFC]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
