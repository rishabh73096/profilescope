import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  FileText,
  FolderGit2,
  Gauge,
  GitCompare,
  History,
  Wrench,
} from "lucide-react";
import { MotionReveal } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/SectionHeading";

const CAPABILITIES = [
  {
    id: "github-intelligence",
    eyebrow: "GitHub",
    title: "Repository & Language Breakdown",
    description:
      "See original vs. forked repos, language byte share, and top projects without confusing stars for skill.",
    icon: FolderGit2,
    href: "/#profile-url-input",
    cta: "Analyze GitHub",
  },
  {
    id: "linkedin-analysis",
    eyebrow: "LinkedIn",
    title: "Consented PDF & Manual Import",
    description:
      "Upload a LinkedIn PDF export or enter details manually, with an editable preview before saving.",
    icon: History,
    href: "/dashboard/linkedin/import",
    cta: "Import LinkedIn",
  },
  {
    id: "ai-skills",
    eyebrow: "AI Assessment",
    title: "Skills Backed by Evidence",
    description:
      "Every skill rating cites the exact repositories or roles behind it, with clear confidence levels.",
    icon: BadgeCheck,
    href: "/features",
    cta: "See methodology",
  },
  {
    id: "unified-reports",
    eyebrow: "Reports & PDF",
    title: "Shareable Technical Reports",
    description:
      "Combine GitHub and LinkedIn into one readable report and download it as a clean PDF.",
    icon: FileText,
    href: "/features",
    cta: "View report format",
  },
  {
    id: "resume-fixer",
    eyebrow: "Resume Fixer",
    title: "Spelling, Section & Bullet Rewriter",
    description:
      "Get overall and section-wise % ratings, spelling & grammar fixes, and copy-ready Before/After bullet rewrites.",
    icon: Wrench,
    href: "/dashboard/resume",
    cta: "Fix my resume",
  },
  {
    id: "ats-score",
    eyebrow: "ATS Score",
    title: "ATS Compatibility & JD Match %",
    description:
      "Check your ATS score %, matched vs. missing keywords against a job description, and formatting readiness.",
    icon: Gauge,
    href: "/dashboard/ats",
    cta: "Check ATS score",
  },
  {
    id: "profile-comparison",
    eyebrow: "Compare",
    title: "Side-by-Side Profile Comparison",
    description:
      "Compare two profiles across shared skills, code activity, and experience without fake scores.",
    icon: GitCompare,
    href: "/dashboard/compare",
    cta: "Compare profiles",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionReveal>
          <SectionHeading
            eyebrow="Capabilities"
            title="Built for clear hiring and technical review."
          />
        </MotionReveal>

        <div className="mt-8 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.id}
                className="grid grid-cols-1 gap-3 py-5 md:grid-cols-12 md:items-center md:gap-6"
              >
                <div className="flex items-center gap-3 md:col-span-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    <Icon className="h-4 w-4 text-[var(--accent-text)]" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                      {cap.eyebrow}
                    </p>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                      {cap.title}
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-[var(--text-secondary)] md:col-span-5">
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
