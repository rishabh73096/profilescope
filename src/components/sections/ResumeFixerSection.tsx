import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, Gauge, SpellCheck, Wrench } from "lucide-react";
import { MotionButton, MotionReveal } from "@/components/ui/MotionPrimitives";

const HIGHLIGHTS = [
  {
    icon: SpellCheck,
    label: "Spelling & Grammar Fixes",
    detail: "Catch typos, tense mismatches, and formatting slips.",
  },
  {
    icon: Wrench,
    label: "Before → After Bullet Rewrites",
    detail: "Turn duty-only lines into impact-focused technical bullets.",
  },
  {
    icon: FileText,
    label: "Section & Role Audit",
    detail: "Fix gaps across Summary, Experience, Projects, and Skills.",
  },
];

export function ResumeFixerSection() {
  return (
    <section
      id="resume-fixer"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-14 sm:py-18"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionReveal className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-xs font-medium tracking-[0.14em] text-[var(--accent-text)] uppercase">
            Resume Analyzer &amp; Fixer
          </p>
          <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Fix your resume before a recruiter sees it.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
            Upload your PDF or paste your resume text to get a 20+ year hiring
            lead audit — with overall &amp; section-wise percentage ratings,
            ATS score check, exact spelling fixes, and copy-ready bullet
            rewrites.
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <MotionButton>
              <Link
                href="/dashboard/resume"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--accent-mint)] px-6 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
              >
                <span>Analyze &amp; Fix My Resume</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </MotionButton>
            <MotionButton>
              <Link
                href="/dashboard/ats"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
              >
                <Gauge className="h-4 w-4 text-[var(--accent-text)]" />
                <span>Check ATS Score %</span>
              </Link>
            </MotionButton>
          </div>

          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-text)]" />
            <span>1 free audit · No login needed for first check</span>
          </p>
        </MotionReveal>

        <MotionReveal
          delay={0.08}
          className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-3"
        >
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-center transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                  <Icon className="h-4 w-4 text-[var(--accent-text)]" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                  {item.label}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </MotionReveal>
      </div>
    </section>
  );
}
