import { ShieldCheck } from "lucide-react";

const PRINCIPLES = [
  "Only supported and accessible information is analyzed.",
  "Private profile information is never scraped or accessed.",
  "LinkedIn analysis requires authorized APIs or user-provided imports.",
  "GitHub analysis uses accessible public REST API information.",
  "AI-generated assessments are explicitly distinguished from verified source data.",
];

export function PrivacySection() {
  return (
    <section
      id="about"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="mb-2 font-mono text-xs font-medium tracking-[0.14em] text-[var(--accent-text)] uppercase">
              Privacy &amp; Transparency
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Public data. Transparent insights.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
              ProfileScope is built around clear data boundaries, source
              attribution, and explicit separation between retrieved records and
              AI-assisted interpretation.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {PRINCIPLES.map((principle) => (
                <div
                  key={principle}
                  className="flex items-start gap-3 px-5 py-4"
                >
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                  <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                    {principle}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
