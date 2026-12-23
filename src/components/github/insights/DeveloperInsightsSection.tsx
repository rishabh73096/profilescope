import { Lightbulb } from "lucide-react";
import type { DeveloperInsight } from "@/types/analytics";

interface DeveloperInsightsSectionProps {
  insights: DeveloperInsight[];
}

export function DeveloperInsightsSection({
  insights,
}: DeveloperInsightsSectionProps) {
  return (
    <section id="section-insights" className="scroll-mt-20 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-[#F8FAFC]">
          Developer Insights
        </h2>
        <span className="rounded-full border border-white/[0.08] bg-[#111827] px-2.5 py-0.5 font-mono text-[11px] text-slate-400">
          Deterministic · Source-Verified
        </span>
      </div>

      <div className="divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-[#111827]/70">
        {insights.map((insight) => (
          <div key={insight.id} className="flex items-start gap-3.5 px-6 py-4">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" />
            <div>
              <p className="text-sm text-[#F8FAFC]">{insight.statement}</p>
              <p className="mt-1 text-xs text-slate-500">{insight.basis}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-500">
        All insights above are computed deterministically from retrieved GitHub
        metadata. AI-powered assessments are reserved for a future milestone.
      </p>
    </section>
  );
}
