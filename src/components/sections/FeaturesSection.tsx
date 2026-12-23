import {
  Activity,
  Briefcase,
  Code2,
  FolderGit2,
  History,
  Sparkles,
} from "lucide-react";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { SectionHeading } from "@/components/ui/SectionHeading";

const FEATURES = [
  {
    title: "Professional Overview",
    description:
      "Synthesize role titles, domain focus, and key credentials into a clear executive summary.",
    icon: <Briefcase className="h-4 w-4 text-[#3B82F6]" />,
    className: "md:col-span-2",
    header: (
      <div className="flex h-24 items-center justify-between rounded-lg border border-white/[0.06] bg-[#080B12]/90 px-5">
        <div className="space-y-2">
          <div className="h-2.5 w-36 rounded bg-slate-700/70" />
          <div className="h-2 w-52 rounded bg-slate-800" />
        </div>
        <div className="flex gap-2">
          <span className="rounded border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-2.5 py-1 font-mono text-[11px] text-blue-300">
            Role Focus
          </span>
          <span className="rounded border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-400">
            Credentials
          </span>
        </div>
      </div>
    ),
  },
  {
    title: "Technical Skill Intelligence",
    description:
      "Map declared skills against observed languages, frameworks, and tooling.",
    icon: <Code2 className="h-4 w-4 text-[#8B5CF6]" />,
    className: "md:col-span-1",
    header: (
      <div className="flex h-24 flex-wrap content-center gap-1.5 rounded-lg border border-white/[0.06] bg-[#080B12]/90 p-4">
        {["TypeScript", "Python", "Next.js", "Go", "PostgreSQL", "Docker"].map(
          (skill) => (
            <span
              key={skill}
              className="rounded border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-300"
            >
              {skill}
            </span>
          ),
        )}
      </div>
    ),
  },
  {
    title: "Project & Repository Analysis",
    description:
      "Inspect repository structure, documentation quality, stars, forks, and maintenance.",
    icon: <FolderGit2 className="h-4 w-4 text-[#3B82F6]" />,
    className: "md:col-span-1",
    header: (
      <div className="flex h-24 flex-col justify-center gap-2 rounded-lg border border-white/[0.06] bg-[#080B12]/90 px-4">
        <div className="flex items-center justify-between font-mono text-[11px] text-slate-300">
          <span>core-engine</span>
          <span className="text-slate-500">public</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div className="h-full w-3/4 rounded-full bg-[#3B82F6]" />
        </div>
      </div>
    ),
  },
  {
    title: "Career Timeline",
    description:
      "Follow progression across roles, organizations, and educational milestones in sequence.",
    icon: <History className="h-4 w-4 text-[#8B5CF6]" />,
    className: "md:col-span-2",
    header: (
      <div className="flex h-24 items-center gap-4 rounded-lg border border-white/[0.06] bg-[#080B12]/90 px-5">
        <div className="flex flex-1 items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3B82F6]" />
          <div className="h-px flex-1 bg-white/[0.12]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3B82F6]/70" />
          <div className="h-px flex-1 bg-white/[0.12]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#8B5CF6]" />
        </div>
        <span className="font-mono text-[11px] text-slate-400">
          Chronological View
        </span>
      </div>
    ),
  },
  {
    title: "Developer Activity",
    description:
      "Observe contribution consistency, repository cadence, and recent engineering focus.",
    icon: <Activity className="h-4 w-4 text-[#3B82F6]" />,
    className: "md:col-span-1",
    header: (
      <div className="flex h-24 items-end gap-1.5 rounded-lg border border-white/[0.06] bg-[#080B12]/90 px-4 py-4">
        {[35, 60, 45, 80, 55, 90, 65, 75, 50, 85].map((height, index) => (
          <div
            key={index}
            style={{ height: `${height}%` }}
            className="flex-1 rounded-sm bg-[#3B82F6]/35"
          />
        ))}
      </div>
    ),
  },
  {
    title: "AI-Powered Assessment",
    description:
      "Structured, source-grounded synthesis highlighting strengths and technical fit—always separated from raw facts.",
    icon: <Sparkles className="h-4 w-4 text-[#8B5CF6]" />,
    className: "md:col-span-2",
    header: (
      <div className="flex h-24 items-center justify-between rounded-lg border border-[#8B5CF6]/20 bg-[#080B12]/90 px-5">
        <div className="space-y-1.5">
          <span className="inline-block rounded bg-[#8B5CF6]/15 px-2 py-0.5 font-mono text-[10px] text-violet-300">
            AI Synthesis
          </span>
          <div className="h-2 w-48 rounded bg-slate-800" />
        </div>
        <span className="rounded border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-400">
          Source-Verified
        </span>
      </div>
    ),
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-b border-white/[0.06] bg-[#080B12] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Capabilities"
          title="Everything you need to understand a professional profile."
          description="Built to bring clarity to hiring evaluations, technical due diligence, and developer discovery."
        />

        <BentoGrid className="mt-14 max-w-6xl md:auto-rows-[16.5rem]">
          {FEATURES.map((feature) => (
            <BentoGridItem
              key={feature.title}
              title={
                <span className="text-base font-semibold text-[#F8FAFC]">
                  {feature.title}
                </span>
              }
              description={
                <span className="text-sm leading-relaxed text-slate-400">
                  {feature.description}
                </span>
              }
              header={feature.header}
              icon={feature.icon}
              className={`border-white/[0.08] bg-[#111827]/70 hover:border-white/[0.16] dark:border-white/[0.08] dark:bg-[#111827]/70 ${feature.className}`}
            />
          ))}
        </BentoGrid>
      </div>
    </section>
  );
}
