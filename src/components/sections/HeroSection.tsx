import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, GitBranch } from "lucide-react";
import { ProfileUrlInput } from "@/components/profile/ProfileUrlInput";
import { MotionButton, MotionHover, MotionSlide } from "@/components/ui/MotionPrimitives";

export function HeroSection() {
  return (
    <section
      id="hero-analyzer"
      className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-14 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="bg-subtle-grid pointer-events-none absolute inset-0 opacity-60"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
        <MotionSlide className="lg:col-span-7">
          <p className="font-mono text-xs font-medium tracking-[0.14em] text-[var(--accent-text)] uppercase">
            Profile Intelligence
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:leading-[1.08]">
            Understand the person behind the profile.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
            Review public GitHub code and LinkedIn career history in one clear,
            source-backed report.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <MotionButton>
              <a
                href="#profile-url-input"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent-mint)] px-4 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
              >
                <span>Analyze a Profile</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </MotionButton>
            <MotionButton>
              <Link
                href="/features"
                className="inline-flex h-10 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
              >
                Explore Features
              </Link>
            </MotionButton>
          </div>

          <div className="mt-7">
            <ProfileUrlInput />
          </div>
        </MotionSlide>

        <MotionHover className="lg:col-span-5">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--accent-mint)]" />
                <span className="font-mono text-xs font-medium text-[var(--text-primary)]">
                  What You Get
                </span>
              </div>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Source-Backed
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                    <GitBranch className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                    GitHub Code &amp; Activity
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    REST API
                  </span>
                </div>
                <p className="mt-1 text-[var(--text-secondary)]">
                  Original repos, languages, stars, forks, and recent commits.
                </p>
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                    <FileText className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                    LinkedIn Career History
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    PDF / Manual
                  </span>
                </div>
                <p className="mt-1 text-[var(--text-secondary)]">
                  Roles, education, and skills you can review and edit.
                </p>
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                    Evidence-Based Summary
                  </span>
                  <span className="font-mono text-[11px] text-[var(--accent-text)]">
                    PDF &amp; Compare
                  </span>
                </div>
                <p className="mt-1 text-[var(--text-secondary)]">
                  Clear skill evidence with zero made-up scores.
                </p>
              </div>
            </div>
          </div>
        </MotionHover>
      </div>
    </section>
  );
}
