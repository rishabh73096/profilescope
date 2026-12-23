import { ShieldCheck } from "lucide-react";

const PRINCIPLES = [
  "Only supported and accessible information is analyzed.",
  "Private profile information is not accessed.",
  "LinkedIn analysis requires authorized data or user-provided exports.",
  "GitHub analysis uses accessible public information.",
  "AI-generated assessments will be distinguished from verified source information.",
];

export function PrivacySection() {
  return (
    <section
      id="about"
      className="border-b border-white/[0.06] bg-[#080B12] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="mb-3 font-mono text-xs font-medium tracking-[0.18em] text-[#8B5CF6] uppercase">
              Privacy & Transparency
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-[#F8FAFC] sm:text-4xl">
              Public data. Transparent insights.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-400">
              ProfileScope is built around clear data boundaries, source
              attribution, and explicit separation between verified profile
              records and AI-assisted synthesis.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-[#111827]/60">
              {PRINCIPLES.map((principle) => (
                <div
                  key={principle}
                  className="flex items-start gap-3.5 px-6 py-4.5"
                >
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#3B82F6]" />
                  <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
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
