"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Compass,
  Download,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  ListChecks,
  Loader2,
  MapPin,
  ShieldCheck,
  Star,
  GitFork,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { LanguageDonutChart } from "@/components/charts/LanguageDonutChart";
import { StatCard } from "@/components/dashboard/StatCard";
import { GitHubIcon, LinkedInIcon } from "@/components/profile/PlatformIcons";
import {
  AuthApiError,
  saveProfileRecord,
  saveReportRecord,
} from "@/lib/auth/api";
import {
  loadAiAnalysisFromSession,
  loadAnalysisInputFromSession,
} from "@/lib/analysis/api";
import {
  buildUnifiedReport,
  downloadUnifiedReportPdf,
  fetchUnifiedReport,
  loadUnifiedReportFromSession,
  ReportApiClientError,
} from "@/lib/report/api";
import { cn } from "@/lib/utils";
import type { UnifiedReportResponse } from "@/types/report";

const REPORT_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "background", label: "Professional Background" },
  { id: "skills", label: "Technical Skills" },
  { id: "github", label: "GitHub Analytics" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "ai-insights", label: "AI Insights" },
  { id: "career", label: "Career Recommendations" },
  { id: "sources", label: "Sources & Limitations" },
];

const CHART_COLORS = [
  "#3B82F6",
  "#8B5CF6",
  "#06B6D4",
  "#10B981",
  "#F59E0B",
  "#EC4899",
];

interface UnifiedReportViewProps {
  profileId: string;
}

export function UnifiedReportView({ profileId }: UnifiedReportViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [report, setReport] = useState<UnifiedReportResponse | null>(() =>
    loadUnifiedReportFromSession(profileId),
  );
  const [isLoading, setIsLoading] = useState<boolean>(
    () => !loadUnifiedReportFromSession(profileId),
  );
  const [error, setError] = useState<string | null>(null);
  const [projectFilter, setProjectFilter] = useState<
    "all" | "github" | "linkedin"
  >("all");
  const [activeNav, setActiveNav] = useState("overview");
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveToAccount = async () => {
    if (!report) return;
    if (!user) {
      router.push(
        `/login?next=${encodeURIComponent(`/dashboard/report/${profileId}`)}`,
      );
      return;
    }

    setIsSaving(true);
    setSaveNotice(null);
    setPdfError(null);
    try {
      const availablePlatforms: ("github" | "linkedin")[] = [];
      if (report.dataCoverage.githubAvailable) availablePlatforms.push("github");
      if (report.dataCoverage.linkedinAvailable) availablePlatforms.push("linkedin");

      const savedProfile = await saveProfileRecord({
        displayName: report.executiveSummary.fullName,
        githubUrl: report.executiveSummary.githubUrl,
        linkedinUrl: report.executiveSummary.linkedinUrl,
        availablePlatforms:
          availablePlatforms.length > 0 ? availablePlatforms : ["github"],
        avatarUrl: report.executiveSummary.avatarUrl,
        summary: report.executiveSummary.summaryText,
      });

      const storedAi = loadAiAnalysisFromSession(profileId);
      await saveReportRecord({
        savedProfileId: savedProfile.id,
        title: `${report.executiveSummary.fullName} — Unified Report`,
        profileName: report.executiveSummary.fullName,
        reportType: report.mode,
        reportPayload: report,
        aiAnalysis: storedAi ?? null,
        sourceRefs: report.executiveSummary.availableSources,
      });

      setSaveNotice("Profile and report saved to your account.");
    } catch (err) {
      setPdfError(
        err instanceof AuthApiError ? err.message : "Failed to save report.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportPdf = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    setPdfError(null);
    try {
      const storedInput = loadAnalysisInputFromSession(profileId);
      const storedAi = loadAiAnalysisFromSession(profileId);
      await downloadUnifiedReportPdf(profileId, {
        github: storedInput?.github ?? null,
        linkedin: storedInput?.linkedin ?? null,
        aiAnalysis: storedAi ?? null,
      });
    } catch (err) {
      setPdfError(
        err instanceof ReportApiClientError
          ? err.message
          : "Failed to export PDF report.",
      );
    } finally {
      setIsExportingPdf(false);
    }
  };

  useEffect(() => {
    if (report) return;

    let cancelled = false;
    const storedInput = loadAnalysisInputFromSession(profileId);
    const storedAi = loadAiAnalysisFromSession(profileId);

    const loadPromise =
      storedInput && (storedInput.github || storedInput.linkedin)
        ? buildUnifiedReport({
            profileId,
            github: storedInput.github ?? null,
            linkedin: storedInput.linkedin ?? null,
            aiAnalysis: storedAi ?? null,
          })
        : fetchUnifiedReport(profileId);

    loadPromise
      .then((res) => {
        if (!cancelled) setReport(res);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof ReportApiClientError
            ? err.message
            : "Failed to load unified profile report.",
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profileId, report]);

  const filteredProjects = useMemo(() => {
    if (!report) return [];
    if (projectFilter === "all") return report.projects;
    return report.projects.filter((p) => p.sourcePlatform === projectFilter);
  }, [report, projectFilter]);

  if (isLoading) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-center px-4 py-28 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--accent-text)]" />
        <p className="mt-4 text-sm text-[var(--text-secondary)]">
          Compiling unified professional profile report...
        </p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Profile Search</span>
        </Link>

        <div className="mt-6 rounded-2xl border border-red-500/30 bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            <div>
              <h1 className="text-lg font-semibold text-[var(--text-primary)]">
                Unified Report Unavailable
              </h1>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                {error || "No report data is available for this profile ID."}
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex rounded-lg bg-[var(--accent-mint)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90"
              >
                Analyze a Profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const {
    executiveSummary,
    background,
    skills,
    githubSummary,
    timeline,
    aiInsights,
    dataCoverage,
    sources,
  } = report;

  const languageChartData = (githubSummary?.languageDistribution ?? []).map(
    (item, idx) => ({
      name: item.name,
      bytes: item.bytes,
      percentage: item.percentage,
      repoCount: 0,
      color: CHART_COLORS[idx % CHART_COLORS.length],
    }),
  );

  const groupedSkills = skills.reduce<Record<string, typeof skills>>(
    (acc, skill) => {
      if (!acc[skill.category]) acc[skill.category] = [];
      acc[skill.category].push(skill);
      return acc;
    },
    {},
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Bar & Section Nav */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Profile Search</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="rounded-full border border-[var(--accent-text)] bg-[var(--accent-mint)] px-2.5 py-0.5 font-mono text-[var(--accent-text)]">
            {report.mode.replace("_", " ")}
          </span>
          <span className="font-mono text-[var(--text-muted)]">
            Generated {new Date(report.generatedAt).toLocaleString()}
          </span>
          <button
            type="button"
            onClick={handleSaveToAccount}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-subtle)] cursor-pointer"
          >
            <Bookmark className="h-3.5 w-3.5 text-[var(--accent-text)]" />
            <span>
              {isSaving
                ? "Saving..."
                : user
                  ? "Save Report"
                  : "Sign in to Save"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-mint)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {isExportingPdf ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Exporting PDF...</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" />
                <span>Export PDF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {saveNotice ? (
        <div
          role="status"
          className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-300"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            {saveNotice}
          </span>
          <Link href="/dashboard" className="font-medium underline">
            View in Dashboard
          </Link>
        </div>
      ) : null}

      {pdfError ? (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-700 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
          <span>{pdfError}</span>
        </div>
      ) : null}

      <nav
        aria-label="Report sections"
        className="mt-5 flex gap-1.5 overflow-x-auto border-b border-[var(--border-subtle)] pb-3"
      >
        {REPORT_SECTIONS.map((sec) => (
          <a
            key={sec.id}
            href={`#report-${sec.id}`}
            onClick={() => setActiveNav(sec.id)}
            className={cn(
              "shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              activeNav === sec.id
                ? "bg-[var(--accent-mint)] text-[var(--accent-text)] border border-[var(--accent-text)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] border border-transparent",
            )}
          >
            {sec.label}
          </a>
        ))}
      </nav>

      <div className="mt-8 space-y-12">
        {/* 1. Executive Summary */}
        <section
          id="report-overview"
          className="scroll-mt-20 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div className="flex items-start gap-5">
              {executiveSummary.avatarUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={executiveSummary.avatarUrl}
                  alt={executiveSummary.fullName}
                  width={80}
                  height={80}
                  className="h-20 w-20 shrink-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                  <LinkedInIcon className="h-8 w-8 text-[var(--accent-text)]" />
                </div>
              )}

              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  {executiveSummary.fullName}
                </h1>
                {executiveSummary.headline ? (
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {executiveSummary.headline}
                  </p>
                ) : null}

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--text-secondary)]">
                  {executiveSummary.currentRole ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      {executiveSummary.currentRole}
                    </span>
                  ) : null}
                  {executiveSummary.location ? (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      {executiveSummary.location}
                    </span>
                  ) : null}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {executiveSummary.availableSources.map((src) => (
                    <span
                      key={src}
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]"
                    >
                      {src}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {executiveSummary.githubUrl ? (
                <a
                  href={executiveSummary.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] hover:border-[var(--border-subtle)]"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                  <ExternalLink className="h-3 w-3 text-[var(--text-muted)]" />
                </a>
              ) : null}
              {executiveSummary.linkedinUrl ? (
                <a
                  href={executiveSummary.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] hover:border-[var(--border-subtle)]"
                >
                  <LinkedInIcon className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                  <span>LinkedIn</span>
                  <ExternalLink className="h-3 w-3 text-[var(--text-muted)]" />
                </a>
              ) : null}
            </div>
          </div>

          <div className="mt-6 border-t border-[var(--border-subtle)] pt-6">
            <h2 className="text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
              Executive Summary
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
              {executiveSummary.summaryText}
            </p>
          </div>
        </section>

        {/* 2. Professional Background */}
        <section
          id="report-background"
          className="scroll-mt-20 space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
        >
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Professional Background
          </h2>

          <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <span className="text-[var(--text-muted)]">Current / Recent Role</span>
              <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                {background.currentRole ?? "Not available"}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <span className="text-[var(--text-muted)]">Total Experience</span>
              <p className="mt-1 font-mono text-sm font-medium text-[var(--text-primary)]">
                {background.totalExperienceLabel ?? "Not available"}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <span className="text-[var(--text-muted)]">Spoken Languages</span>
              <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                {background.languages.length > 0
                  ? background.languages.join(", ")
                  : "Not available"}
              </p>
            </div>
          </div>

          {background.certifications.length > 0 ? (
            <div className="pt-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] uppercase">
                <Award className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                <span>Certifications (User-Provided)</span>
              </h3>
              <ul className="mt-2 space-y-1 text-xs text-[var(--text-secondary)]">
                {background.certifications.map((c, i) => (
                  <li key={i}>
                    • {c.name ?? "Unnamed certification"}
                    {c.issuingOrganization ? ` — ${c.issuingOrganization}` : ""}
                    {c.issueDate ? ` (${c.issueDate})` : ""}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        {/* 3. Unified Technical Skills */}
        <section id="report-skills" className="scroll-mt-20 space-y-4">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Unified Technical Skills
          </h2>

          {skills.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
              No technical skills data available from the provided sources.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {Object.entries(groupedSkills).map(([category, items]) => (
                <div
                  key={category}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                >
                  <h3 className="text-xs font-semibold tracking-wider text-[var(--accent-text)] uppercase">
                    {category}
                  </h3>
                  <ul className="mt-3 divide-y divide-[var(--border-subtle)]">
                    {items.map((skill) => (
                      <li key={skill.name} className="py-2.5 first:pt-0 last:pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-[var(--text-primary)]">
                            {skill.name}
                          </span>
                          <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                            {skill.assessmentLevel} · {skill.confidence}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                          Sources: {skill.evidenceSources.join(", ")}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. GitHub Analytics Summary */}
        <section id="report-github" className="scroll-mt-20 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              GitHub Analytics Summary
            </h2>
            {githubSummary ? (
              <Link
                href={`/dashboard/github/${encodeURIComponent(githubSummary.username)}`}
                className="text-xs font-medium text-[var(--accent-text)] hover:underline"
              >
                Open Detailed GitHub Dashboard →
              </Link>
            ) : null}
          </div>

          {!githubSummary ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
              GitHub profile data is not available in this report.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                <StatCard label="Public Repos" value={githubSummary.publicRepos} />
                <StatCard label="Total Stars" value={githubSummary.totalStars} />
                <StatCard label="Total Forks" value={githubSummary.totalForks} />
                <StatCard label="Followers" value={githubSummary.followers} />
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                  <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
                    Language Distribution
                  </h3>
                  <LanguageDonutChart data={languageChartData} />
                </div>

                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Top Repositories
                  </h3>
                  <ul className="mt-4 divide-y divide-[var(--border-subtle)]">
                    {githubSummary.topRepositories.map((repo) => (
                      <li key={repo.name} className="py-2.5 first:pt-0 last:pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <a
                            href={repo.htmlUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)]"
                          >
                            {repo.name}
                          </a>
                          <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--text-secondary)]">
                            <span className="inline-flex items-center gap-1">
                              <Star className="h-3 w-3 text-amber-400" />
                              {repo.stars}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <GitFork className="h-3 w-3 text-[var(--accent-text)]" />
                              {repo.forks}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </section>

        {/* 5. Unified Project Portfolio */}
        <section id="report-projects" className="scroll-mt-20 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
              <FolderGit2 className="h-4 w-4 text-[var(--accent-text)]" />
              <span>Unified Project Portfolio</span>
            </h2>

            <div className="flex gap-1.5">
              {(["all", "github", "linkedin"] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setProjectFilter(filter)}
                  className={cn(
                    "rounded-lg border px-3 py-1 text-xs capitalize cursor-pointer",
                    projectFilter === filter
                      ? "border-[var(--accent-text)] bg-[var(--accent-mint)] text-[var(--accent-text)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]",
                  )}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
              No projects match the selected filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredProjects.slice(0, 12).map((project) => (
                <article
                  key={project.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {project.name}
                    </h3>
                    <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] uppercase">
                      {project.sourcePlatform}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {project.description ?? "No description provided."}
                  </p>
                  {project.technologies.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 5).map((t) => (
                        <span
                          key={t}
                          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-xs text-[var(--accent-text)] hover:underline"
                    >
                      <span>View Repository</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 6. Professional Experience Timeline */}
        <section id="report-experience" className="scroll-mt-20 space-y-4">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Professional Experience & Education Timeline
          </h2>

          {timeline.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
              No LinkedIn employment or education entries were provided.
            </div>
          ) : (
            <div className="space-y-3">
              {timeline.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {entry.kind === "employment" ? (
                        <Briefcase className="h-4 w-4 text-[var(--accent-text)]" />
                      ) : (
                        <GraduationCap className="h-4 w-4 text-[var(--accent-text)]" />
                      )}
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                          {entry.title}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {entry.organization}
                        </p>
                      </div>
                    </div>
                    <div className="text-right font-mono text-xs text-[var(--text-secondary)]">
                      <span>
                        {entry.startDate ?? "Unknown"} —{" "}
                        {entry.endDate ?? "Unknown"}
                      </span>
                      {entry.durationLabel ? (
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {entry.durationLabel}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  {entry.description ? (
                    <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {entry.description}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 7 & 8. AI Insights & Career Recommendations */}
        <section id="report-ai-insights" className="scroll-mt-20 space-y-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
            <ListChecks className="h-4 w-4 text-[var(--accent-text)]" />
            <span>AI-Powered Insights & Career Recommendations</span>
          </h2>

          {!aiInsights.available ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
              {aiInsights.reason}
            </div>
          ) : (
            <div id="report-career" className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <h3 className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                  Strengths
                </h3>
                <ul className="mt-3 space-y-3 text-xs text-[var(--text-secondary)]">
                  {aiInsights.strengths.map((s, idx) => (
                    <li key={idx}>
                      <strong className="text-white">{s.title}:</strong>{" "}
                      {s.description}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                  Improvement Areas
                </h3>
                <ul className="mt-3 space-y-3 text-xs text-[var(--text-secondary)]">
                  {aiInsights.improvementAreas.map((item, idx) => (
                    <li key={idx}>
                      <strong className="text-white">{item.area}:</strong>{" "}
                      {item.reasoning}
                    </li>
                  ))}
                </ul>
              </div>

              {aiInsights.careerInsights ? (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-2">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                    <Compass className="h-4 w-4 text-[var(--accent-text)]" />
                    <span>Career Directions & Recommended Next Steps</span>
                  </h3>
                  <div className="mt-4 grid grid-cols-1 gap-5 text-xs md:grid-cols-3">
                    <div>
                      <p className="font-semibold text-[var(--text-secondary)] uppercase">
                        Suggested Roles
                      </p>
                      <ul className="mt-2 space-y-1 text-[var(--text-primary)]">
                        {aiInsights.careerInsights.suggestedRoles.map((r) => (
                          <li key={r}>• {r}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--text-secondary)] uppercase">
                        Recommended Learning
                      </p>
                      <ul className="mt-2 space-y-1 text-[var(--text-primary)]">
                        {aiInsights.careerInsights.recommendedSkills.map((s) => (
                          <li key={s}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--text-secondary)] uppercase">
                        Project Recommendations
                      </p>
                      <ul className="mt-2 space-y-1 text-[var(--text-primary)]">
                        {aiInsights.careerInsights.projectIdeas.map((p) => (
                          <li key={p}>• {p}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </section>

        {/* 9. Data Coverage, Sources & Transparency */}
        <section
          id="report-sources"
          className="scroll-mt-20 space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
        >
          <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
            <ShieldCheck className="h-4 w-4 text-[var(--accent-text)]" />
            <span>Data Coverage, Sources & Transparency</span>
          </h2>

          <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
            {[
              { label: "GitHub Data", ok: dataCoverage.githubAvailable },
              { label: "LinkedIn Data", ok: dataCoverage.linkedinAvailable },
              { label: "AI Analysis", ok: dataCoverage.aiAnalysisAvailable },
              { label: "Projects", ok: dataCoverage.projectsAvailable },
              { label: "Employment History", ok: dataCoverage.employmentAvailable },
              { label: "Education Records", ok: dataCoverage.educationAvailable },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2"
              >
                {item.ok ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                )}
                <span className={item.ok ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                  <th className="px-4 py-2.5 font-medium">Category</th>
                  <th className="px-4 py-2.5 font-medium">Platform</th>
                  <th className="px-4 py-2.5 font-medium">Method</th>
                  <th className="px-4 py-2.5 font-medium">Trust Classification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {sources.map((src) => (
                  <tr key={src.category}>
                    <td className="px-4 py-2.5 text-[var(--text-primary)]">{src.category}</td>
                    <td className="px-4 py-2.5 text-[var(--text-secondary)]">{src.platform}</td>
                    <td className="px-4 py-2.5 text-[var(--text-secondary)]">{src.importMethod}</td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                      {src.trustLevel.replace("_", " ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {dataCoverage.missingNotes.length > 0 ? (
            <div className="text-xs text-[var(--text-secondary)]">
              <p className="font-medium text-[var(--text-secondary)]">Unavailable Information:</p>
              <ul className="mt-1 space-y-1">
                {dataCoverage.missingNotes.map((note) => (
                  <li key={note}>• {note}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
