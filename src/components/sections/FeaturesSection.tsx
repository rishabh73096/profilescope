import Link from "next/link";
import {
  ArrowRight,
  Code2,
  FileText,
  FolderGit2,
  GitCompare,
  History,
  Sparkles,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

const CAPABILITIES = [
  {
    id: "github-intelligence",
    eyebrow: "GitHub Intelligence",
    title: "Repository & Language Signal Without Vanity Metrics",
    description:
      "Inspect original versus forked repositories, language byte distributions, top starred projects, and recent public events without mistaking star counts for expertise.",
    icon: FolderGit2,
    href: "/#profile-url-input",
    cta: "Analyze a GitHub profile",
  },
  {
    id: "linkedin-analysis",
    eyebrow: "LinkedIn Analysis",
    title: "Consented PDF Import, Manual Entry & Official OAuth",
    description:
      "Extract work history, education, skills, and certifications from LinkedIn PDF exports into an editable preview—never relying on brittle scraping.",
    icon: History,
    href: "/dashboard/linkedin/import",
    cta: "Import a LinkedIn profile",
  },
  {
    id: "ai-skills",
    eyebrow: "AI-Powered Skills Assessment",
    title: "Evidence-Backed Confidence Labels Across 8 Domains",
    description:
      "Every skill assessment cites concrete repository or employment evidence and assigns Strong, Moderate, Limited, or Not Enough Evidence labels.",
    icon: Sparkles,
    href: "/features",
    cta: "Explore AI methodology",
  },
  {
    id: "unified-reports",
    eyebrow: "Unified Professional Reports & PDF Export",
    title: "One Assessment Document Ready for Hiring Teams",
    description:
      "Combine GitHub analytics, LinkedIn career timelines, and AI insights into a structured report with multi-page PDF export and full source disclosures.",
    icon: FileText,
    href: "/features",
    cta: "View report structure",
  },
  {
    id: "profile-comparison",
    eyebrow: "Profile Comparison",
    title: "Balanced Side-by-Side Evaluation Without Fake Rankings",
    description:
      "Compare two GitHub profiles, two LinkedIn profiles, or cross-platform profiles across common skills, unique strengths, and evidence coverage.",
    icon: GitCompare,
    href: "/dashboard/compare",
    cta: "Open comparison workspace",
  },
  {
    id: "developer-insights",
    eyebrow: "Deterministic & AI Insights",
    title: "Transparent Facts Separated From Interpretation",
    description:
      "Distinguish retrieved source records, user-provided imports, and AI-generated interpretations with zero fabricated scores.",
    icon: Code2,
    href: "/how-it-works",
    cta: "See how it works",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Capabilities"
          title="Everything you need to evaluate a professional profile."
          description="Structured developer analytics, consented career imports, and evidence-grounded AI synthesis in one cohesive workspace."
        />

        <div className="mt-12 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.id}
                className="grid grid-cols-1 gap-4 py-7 md:grid-cols-12 md:items-center md:gap-8"
              >
                <div className="flex items-center gap-3 md:col-span-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    <Icon className="h-4 w-4 text-[var(--accent-text)]" />
                  </div>
                  <div>
                    <p className="font-mono text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                      {cap.eyebrow}
                    </p>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {cap.title}
                    </h3>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[var(--text-secondary)] md:col-span-5">
                  {cap.description}
                </p>

                <div className="md:col-span-3 md:text-right">
                  <Link
                    href={cap.href}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-text)] hover:underline"
                  >
                    <span>{cap.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
