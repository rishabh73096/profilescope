"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Compass,
  FolderGit2,
  Layers,
  Loader2,
  RefreshCw,
  ScanSearch,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  AnalysisApiClientError,
  loadAiAnalysisFromSession,
  loadAnalysisInputFromSession,
  loadLatestSourcesFromSession,
  runAiProfileAnalysis,
  saveAiAnalysisToSession,
  saveAnalysisInputToSession,
  type StoredAnalysisInput,
} from "@/lib/analysis/api";
import { cn } from "@/lib/utils";
import type {
  AiProfileAnalysisResponse,
  ConfidenceLevel,
  SkillAssessmentLabel,
} from "@/types/analysis";

interface AiAnalysisDashboardProps {
  profileId: string;
}

const PROCESSING_STAGES = [
  "Preparing profile information",
  "Analyzing technical skills",
  "Reviewing projects",
  "Evaluating professional experience",
  "Generating career insights",
  "Preparing final report",
];

function getAssessmentBadgeStyle(label: SkillAssessmentLabel): string {
  switch (label) {
    case "Strong Evidence":
      return "border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300";
    case "Moderate Evidence":
      return "border-[var(--accent-text)] bg-[var(--accent-mint)] text-[var(--accent-text)]";
    case "Limited Evidence":
      return "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300";
    default:
      return "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]";
  }
}

function getConfidenceBadgeStyle(level: ConfidenceLevel): string {
  switch (level) {
    case "High":
      return "text-emerald-800 dark:text-emerald-300";
    case "Medium":
      return "text-[var(--accent-text)]";
    default:
      return "text-[var(--text-secondary)]";
  }
}

export function AiAnalysisDashboard({ profileId }: AiAnalysisDashboardProps) {
  const [input, setInput] = useState<StoredAnalysisInput | null>(() =>
    loadAnalysisInputFromSession(profileId),
  );
  const [result, setResult] = useState<AiProfileAnalysisResponse | null>(() =>
    loadAiAnalysisFromSession(profileId),
  );
  const [isLoading, setIsLoading] = useState<boolean>(() => {
    const existingResult = loadAiAnalysisFromSession(profileId);
    const existingInput = loadAnalysisInputFromSession(profileId);
    return !existingResult && Boolean(existingInput?.github || existingInput?.linkedin);
  });
  const [error, setError] = useState<string | null>(null);
  const [expandedSkills, setExpandedSkills] = useState<Record<string, boolean>>({});
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({});
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const latestSources = loadLatestSourcesFromSession();
  const canCombine =
    Boolean(input) &&
    ((Boolean(input?.github) && !input?.linkedin && Boolean(latestSources.linkedin)) ||
      (Boolean(input?.linkedin) && !input?.github && Boolean(latestSources.github)));

  useEffect(() => {
    if (result || !input || (!input.github && !input.linkedin)) {
      return;
    }

    let cancelled = false;
    runAiProfileAnalysis(input, false)
      .then((res) => {
        if (cancelled) return;
        saveAiAnalysisToSession(profileId, res);
        setResult(res);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof AnalysisApiClientError
            ? err.message
            : "Failed to generate AI profile intelligence.",
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profileId, input, result]);

  const handleRerun = async (overrideInput?: StoredAnalysisInput, refresh = true) => {
    const targetInput = overrideInput ?? input;
    if (!targetInput || (!targetInput.github && !targetInput.linkedin)) return;

    setIsLoading(true);
    setError(null);
    try {
      const res = await runAiProfileAnalysis(targetInput, refresh);
      saveAiAnalysisToSession(profileId, res);
      setResult(res);
    } catch (err) {
      setError(
        err instanceof AnalysisApiClientError
          ? err.message
          : "Failed to regenerate AI profile intelligence.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCombineSources = () => {
    const combined: StoredAnalysisInput = {
      github: input?.github ?? latestSources.github ?? null,
      linkedin: input?.linkedin ?? latestSources.linkedin ?? null,
    };
    saveAnalysisInputToSession(profileId, combined);
    setInput(combined);
    setResult(null);
    void handleRerun(combined, true);
  };

  if (!input || (!input.github && !input.linkedin)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Profile Search</span>
        </Link>

        <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <ScanSearch className="mx-auto h-8 w-8 text-[var(--accent-text)]" />
          <h1 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
            No Profile Data Loaded for AI Analysis
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Start by analyzing a GitHub profile or importing a LinkedIn profile
            so ProfileScope has evidence to evaluate.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="rounded-lg bg-[var(--accent-mint)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90"
            >
              Analyze a Profile
            </Link>
            <Link
              href="/dashboard/linkedin/import"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:text-[var(--text-primary)]"
            >
              Import LinkedIn Profile
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
          <div className="flex items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--accent-text)]" />
            <div>
              <h1 className="text-base font-semibold text-[var(--text-primary)]">
                Generating Evidence-Based Profile Intelligence
              </h1>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Processing pipeline stages (server-side structured evaluation):
              </p>
            </div>
          </div>

          <ul className="mt-6 space-y-2.5 border-t border-[var(--border-subtle)] pt-5 text-xs text-[var(--text-secondary)]">
            {PROCESSING_STAGES.map((stage) => (
              <li key={stage} className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-mint)]" />
                <span>{stage}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  if (error || !result) {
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
                AI Analysis Unavailable
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {error || "No AI analysis output was returned."}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void handleRerun(undefined, true)}
                  className="rounded-lg bg-[var(--accent-mint)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 cursor-pointer"
                >
                  Retry Analysis
                </button>
                <Link
                  href="/"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Return to Search
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const skillCategories = Array.from(
    new Set(result.skillsAssessment.map((s) => s.category)),
  );
  const filteredSkills =
    selectedCategory === "all"
      ? result.skillsAssessment
      : result.skillsAssessment.filter((s) => s.category === selectedCategory);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Profile Search</span>
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              AI Profile Intelligence
            </h1>
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent-text)]">
              {result.meta.mode.replace("_", " ")}
            </span>
          </div>
          <p className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
            Provider: {result.meta.provider} ({result.meta.model}) · Analyzed{" "}
            {new Date(result.meta.analyzedAt).toLocaleString()}
            {result.meta.cached ? " · Cached" : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canCombine ? (
            <button
              type="button"
              onClick={handleCombineSources}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-violet-200 hover:bg-[var(--bg-elevated)] cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Combine GitHub + LinkedIn</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => void handleRerun(undefined, true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-text)] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Regenerate</span>
          </button>

          <Link
            href={`/dashboard/report/${encodeURIComponent(profileId)}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-mint)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90"
          >
            <span>View Unified Report</span>
          </Link>
        </div>
      </div>

      {/* 1. AI Professional Overview */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-mono tracking-wider text-[var(--accent-text)] uppercase">
          <ScanSearch className="h-4 w-4" />
          <span>1. AI Professional Overview</span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
          {result.overview.summary}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-6 md:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase">
              Professional Positioning
            </h3>
            <p className="mt-1.5 text-sm text-[var(--text-primary)]">
              {result.overview.professionalPositioning}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase">
              Main Technical Focus
            </h3>
            <p className="mt-1.5 text-sm text-[var(--text-primary)]">
              {result.overview.mainTechnicalFocus}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase">
              Experience Overview
            </h3>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {result.overview.experienceOverview}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase">
              Developer Profile Overview
            </h3>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {result.overview.developerProfileOverview}
            </p>
          </div>
        </div>

        {result.overview.primaryFocus.length > 0 ? (
          <div className="mt-5 flex flex-wrap gap-2">
            {result.overview.primaryFocus.map((tag) => (
              <span
                key={tag}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-secondary)]"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </section>

      {/* 2. Technical Skills Assessment */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            2. Technical Skills Assessment
          </h2>

          {skillCategories.length > 1 ? (
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter skills by category"
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
            >
              <option value="all">All categories</option>
              {skillCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          ) : null}
        </div>

        {filteredSkills.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
            Insufficient evidence to assess specific technical skills.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {filteredSkills.map((skill) => {
              const isExpanded = Boolean(expandedSkills[skill.name]);
              return (
                <div key={`${skill.category}-${skill.name}`} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {skill.name}
                        </span>
                        <span className="text-xs text-[var(--text-secondary)]">
                          {skill.category}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {skill.reasoning}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "rounded-md border px-2.5 py-0.5 text-[11px] font-medium",
                          getAssessmentBadgeStyle(skill.assessment),
                        )}
                      >
                        {skill.assessment}
                      </span>
                      <span
                        className={cn(
                          "font-mono text-[11px]",
                          getConfidenceBadgeStyle(skill.confidence),
                        )}
                      >
                        {skill.confidence} confidence
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSkills((prev) => ({
                            ...prev,
                            [skill.name]: !prev[skill.name],
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <span>Evidence</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3 w-3" />
                        ) : (
                          <ChevronDown className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded ? (
                    <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs text-[var(--text-secondary)]">
                      <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                        Sources: {skill.evidenceSources.join(", ") || "N/A"}
                      </p>
                      <ul className="mt-2 space-y-1">
                        {skill.evidence.map((item, idx) => (
                          <li key={idx}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Project Intelligence */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
          <FolderGit2 className="h-4 w-4 text-[var(--accent-text)]" />
          <span>3. Project Intelligence</span>
        </h2>

        {result.projectAnalysis.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
            No GitHub repositories or LinkedIn projects were available for
            project-level analysis.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {result.projectAnalysis.map((project) => {
              const isExpanded = Boolean(expandedProjects[project.name]);
              return (
                <article
                  key={project.name}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {project.name}
                      </h3>
                      <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                        Source: {project.source} · Complexity:{" "}
                        {project.technicalComplexity}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedProjects((prev) => ({
                          ...prev,
                          [project.name]: !prev[project.name],
                        }))
                      }
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] text-[var(--text-secondary)] cursor-pointer"
                    >
                      {isExpanded ? "Hide Evidence" : "Show Evidence"}
                    </button>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {project.overview}
                  </p>
                  <p className="mt-2 text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-secondary)]">Functionality:</strong>{" "}
                    {project.mainFunctionality}
                  </p>

                  {project.technologiesUsed.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.technologiesUsed.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  <p className="mt-3 text-[11px] italic text-[var(--text-muted)]">
                    {project.metadataOnlyNote}
                  </p>

                  {isExpanded ? (
                    <div className="mt-3 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-secondary)]">
                      <p className="font-medium text-[var(--text-primary)]">
                        Supporting Evidence:
                      </p>
                      <ul className="space-y-1 text-[var(--text-secondary)]">
                        {project.evidence.map((ev, i) => (
                          <li key={i}>• {ev}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Professional Experience */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
          <Briefcase className="h-4 w-4 text-[var(--accent-text)]" />
          <span>4. Professional Experience Analysis</span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {result.experienceAnalysis.summary}
        </p>

        {result.experienceAnalysis.careerProgression.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase">
                Career Progression
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)]">
                {result.experienceAnalysis.careerProgression.map((item, idx) => (
                  <li key={idx}>• {item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase">
                Demonstrated Responsibilities
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)]">
                {result.experienceAnalysis.demonstratedResponsibilities.map(
                  (item, idx) => (
                    <li key={idx}>• {item}</li>
                  ),
                )}
              </ul>
            </div>
          </div>
        ) : null}
      </section>

      {/* 5 & 6. Strengths and Improvement Areas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <span>5. Strengths</span>
          </h2>
          <ul className="mt-4 space-y-4">
            {result.strengths.map((item, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {item.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.description}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              6. Critical Gaps &amp; How to Fix Them
            </h2>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {result.improvementAreas.length} actionable points
            </span>
          </div>
          <ol className="mt-4 space-y-4">
            {result.improvementAreas.map((item, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--bg-elevated)] font-mono text-xs font-semibold text-[var(--accent-text)]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.area}
                    </p>
                    <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                        Gap / Why It Matters
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {item.reasoning}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[var(--accent-text)]/25 bg-[var(--accent-mint)]/15 px-3 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                        How to Fix
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-primary)]">
                        {item.suggestedAction}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* 7. Career Insights */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
          <Compass className="h-4 w-4 text-[var(--accent-text)]" />
          <span>7. Career Insights</span>
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase">
              Suggested Roles
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-primary)]">
              {result.careerInsights.suggestedRoles.map((r) => (
                <li key={r}>• {r}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase">
              Recommended Skills to Develop
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-primary)]">
              {result.careerInsights.recommendedSkills.map((s) => (
                <li key={s}>• {s}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase">
              Suggested Project Ideas
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-primary)]">
              {result.careerInsights.projectIdeas.map((p) => (
                <li key={p}>• {p}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 8. Evidence & Sources */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-xs">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
          <ShieldCheck className="h-4 w-4 text-[var(--accent-text)]" />
          <span>8. Evidence, Sources & Transparency</span>
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <p className="font-semibold text-emerald-800 dark:text-emerald-300">Verified Sources</p>
            <ul className="mt-1.5 space-y-1 text-[var(--text-secondary)]">
              {result.evidenceAndSources.verifiedSources.length > 0 ? (
                result.evidenceAndSources.verifiedSources.map((s) => (
                  <li key={s}>• {s}</li>
                ))
              ) : (
                <li className="text-[var(--text-muted)]">None provided</li>
              )}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-[var(--accent-text)]">User-Provided Sources</p>
            <ul className="mt-1.5 space-y-1 text-[var(--text-secondary)]">
              {result.evidenceAndSources.userProvidedSources.length > 0 ? (
                result.evidenceAndSources.userProvidedSources.map((s) => (
                  <li key={s}>• {s}</li>
                ))
              ) : (
                <li className="text-[var(--text-muted)]">None provided</li>
              )}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-amber-800 dark:text-amber-300">
              Missing / Unavailable Data
            </p>
            <ul className="mt-1.5 space-y-1 text-[var(--text-secondary)]">
              {result.evidenceAndSources.missingInformation.map((m) => (
                <li key={m}>• {m}</li>
              ))}
            </ul>
          </div>
        </div>

        {result.limitations.length > 0 ? (
          <div className="mt-4 border-t border-[var(--border-subtle)] pt-4 text-[var(--text-secondary)]">
            <p className="font-medium text-[var(--text-secondary)]">Analysis Limitations:</p>
            <ul className="mt-1 space-y-1">
              {result.limitations.map((lim, i) => (
                <li key={i}>• {lim}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </div>
  );
}
