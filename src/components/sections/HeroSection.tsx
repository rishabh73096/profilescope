import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, GitBranch } from "lucide-react";
import { ProfileUrlInput } from "@/components/profile/ProfileUrlInput";

export function HeroSection() {
  return (
    <section
      id="hero-analyzer"
      className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-16 sm:py-22"
    >
      <div
        aria-hidden="true"
        className="bg-subtle-grid pointer-events-none absolute inset-0 opacity-70"
      />

      <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
        {/* Left: Headline, CTAs & URL Input */}
        <div className="lg:col-span-7">
          <p className="font-mono text-xs font-medium tracking-[0.16em] text-[var(--accent-text)] uppercase">
            Professional Profile Intelligence
          </p>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:leading-[1.08]">
            Understand the Professional Behind the Profile.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Turn GitHub and LinkedIn information into meaningful technical
            insights, project intelligence, and professional reports.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#profile-url-input"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent-mint)] px-4 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
            >
              <span>Analyze a Profile</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/features"
              className="inline-flex h-10 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
            >
              Explore Features
            </Link>
          </div>

          <div className="mt-8">
            <ProfileUrlInput />
          </div>
        </div>

        {/* Right: Structured Product Interface Preview */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--accent-mint)]" />
                <span className="font-mono text-xs font-medium text-[var(--text-primary)]">
                  Unified Assessment Structure
                </span>
              </div>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Source-Attributed
              </span>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                    <GitBranch className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                    GitHub Repository Signal
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    REST API
                  </span>
                </div>
                <p className="mt-1.5 text-[var(--text-secondary)]">
                  Original vs. forked repos, raw language byte counts, stars,
                  forks, and recent public events.
                </p>
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                    <FileText className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                    LinkedIn Career Context
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    PDF / Manual / OAuth
                  </span>
                </div>
                <p className="mt-1.5 text-[var(--text-secondary)]">
                  Editable experience timeline, education, certifications, and
                  user-consented profile imports.
                </p>
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                    Evidence-Backed Assessment
                  </span>
                  <span className="font-mono text-[11px] text-[var(--accent-text)]">
                    PDF &amp; Compare
                  </span>
                </div>
                <p className="mt-1.5 text-[var(--text-secondary)]">
                  Every skill claim cites supporting repositories or roles,
                  distinguishing facts from AI interpretation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
