import { MotionReveal } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PROFILESCOPE_FAQS } from "@/lib/seo/faqData";

export function FaqSection() {
  return (
    <section
      id="faq"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionReveal>
          <SectionHeading
            eyebrow="Frequently Asked Questions"
            title="Clear answers about ProfileScope."
            description="Direct explanations of data sources, LinkedIn import options, AI evidence methodology, and privacy boundaries."
          />
        </MotionReveal>

        <MotionReveal delay={0.08} className="mt-10 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
          {PROFILESCOPE_FAQS.map((faq) => (
            <div key={faq.question} className="p-5 sm:p-6">
              <h3 className="text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                {faq.question}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {faq.answer}
              </p>
            </div>
          ))}
        </MotionReveal>
      </div>
    </section>
  );
}
