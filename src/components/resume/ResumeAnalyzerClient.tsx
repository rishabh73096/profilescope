"use client";

import { useEffect, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  FileCheck2,
  FileText,
  FileUp,
  Loader2,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  SpellCheck,
  Target,
  Wrench,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  analyzeResumeRequest,
  fetchResumeQuota,
  ResumeApiClientError,
} from "@/lib/resume/api";
import { cn } from "@/lib/utils";
import type { ResumeAnalysisResponse, ResumeQuotaStatus } from "@/types/resume";

function getSectionStatusBadge(
  status: "Strong" | "Needs Improvement" | "Missing" | "Weak",
): string {
  switch (status) {
    case "Strong":
      return "border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300";
    case "Needs Improvement":
      return "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300";
    case "Weak":
    case "Missing":
      return "border-red-500/35 bg-red-500/10 text-red-700 dark:text-red-300";
  }
}

export function ResumeAnalyzerClient() {
  const { user, isLoading: authLoading } = useAuth();

  const [mode, setMode] = useState<"pdf" | "text">("pdf");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [consentConfirmed, setConsentConfirmed] = useState(false);

  const [quota, setQuota] = useState<ResumeQuotaStatus | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loginRequired, setLoginRequired] = useState(false);
  const [result, setResult] = useState<ResumeAnalysisResponse | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    fetchResumeQuota()
      .then((q) => {
        setQuota(q);
        setLoginRequired(q.requiresLogin);
      })
      .catch(() => {
        // Non-blocking; backend still enforces on submit.
      });
  }, [authLoading, user]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleFileSelect = (selected: File | null) => {
    setError(null);
    if (!selected) {
      setFile(null);
      return;
    }
    const isPdf =
      selected.type === "application/pdf" ||
      selected.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setError("Only PDF files (.pdf) are supported.");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError("Resume PDF must be 5 MB or smaller.");
      return;
    }
    setFile(selected);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0] ?? null;
    handleFileSelect(dropped);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!consentConfirmed) {
      setError("Please confirm consent before analyzing your resume.");
      return;
    }
    if (mode === "pdf" && !file) {
      setError("Please upload your resume PDF file.");
      return;
    }
    if (mode === "text" && resumeText.trim().length < 80) {
      setError("Please paste at least 80 characters of resume text.");
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await analyzeResumeRequest({
        file: mode === "pdf" ? file : null,
        resumeText: mode === "text" ? resumeText : undefined,
        targetRole: targetRole.trim() || undefined,
        experienceLevel: experienceLevel.trim() || undefined,
        consentConfirmed,
      });
      setResult(data);
      if (!user) {
        setQuota({
          authenticated: false,
          freeLimit: 1,
          freeRemaining: 0,
          requiresLogin: true,
        });
      }
    } catch (err) {
      if (err instanceof ResumeApiClientError) {
        if (err.code === "RESUME_LOGIN_REQUIRED" || err.statusCode === 401) {
          setLoginRequired(true);
        }
        setError(err.message);
      } else {
        setError("An unexpected error occurred while analyzing your resume.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
            <FileCheck2 className="h-3.5 w-3.5" />
            <span>Resume Intelligence &amp; AI Fixer</span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Resume Analyzer &amp; Fixer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-secondary)]">
            Get a 20+ year hiring lead audit covering spelling &amp; grammar
            fixes, section-by-section gaps, before/after bullet rewrites, and
            role-specific skills alignment.
          </p>
        </div>

        {/* Quota pill */}
        <div className="shrink-0">
          {user ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Signed in · Unlimited Resume Audits</span>
            </span>
          ) : quota?.requiresLogin || loginRequired ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/10 px-3.5 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300">
              <Lock className="h-3.5 w-3.5" />
              <span>1 Free Audit Used · Sign in for More</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent-text)]" />
              <span>Free Trial: 1 Free Resume Audit</span>
            </span>
          )}
        </div>
      </div>

      {/* Login Gate Banner if free trial exhausted */}
      {!user && loginRequired ? (
        <section className="mt-8 rounded-2xl border border-[var(--accent-text)]/40 bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                <Lock className="h-3.5 w-3.5" />
                <span>Free Trial Complete</span>
              </div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Sign in to analyze more resumes
              </h2>
              <p className="max-w-xl text-sm text-[var(--text-secondary)]">
                You have used your 1 free guest resume audit. Create a free
                ProfileScope account or sign in to unlock unlimited resume
                audits, bullet rewrites, and saved reports.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:shrink-0">
              <Link
                href="/login?next=/dashboard/resume"
                className="inline-flex h-11 sm:h-10 items-center justify-center rounded-xl bg-[var(--accent-mint)] px-5 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90"
              >
                Sign In
              </Link>
              <Link
                href="/register?next=/dashboard/resume"
                className="inline-flex h-11 sm:h-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* Input Form */}
      {!(loginRequired && !user && !result) ? (
        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              1. Provide Your Resume
            </h2>
            <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
              <button
                type="button"
                onClick={() => setMode("pdf")}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  mode === "pdf"
                    ? "bg-[var(--accent-mint)] text-[var(--accent-ink)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                )}
              >
                Upload PDF
              </button>
              <button
                type="button"
                onClick={() => setMode("text")}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  mode === "text"
                    ? "bg-[var(--accent-mint)] text-[var(--accent-ink)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                )}
              >
                Paste Text
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="resume-target-role"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Target Role (Optional)
              </label>
              <input
                id="resume-target-role"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Full-Stack Engineer, Next.js Developer"
                className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="resume-exp-level"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Experience Level (Optional)
              </label>
              <input
                id="resume-exp-level"
                type="text"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                placeholder="e.g. Fresher, 2+ years, Senior"
                className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none"
              />
            </div>
          </div>

          {mode === "pdf" ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={cn(
                "mt-5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors sm:p-8",
                isDragging
                  ? "border-[var(--accent-text)] bg-[var(--accent-mint)]/10"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]",
              )}
            >
              <FileUp className="h-8 w-8 text-[var(--accent-text)]" />
              <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
                {file ? file.name : "Drag and drop your resume PDF here"}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Text-based PDF only, up to 5 MB
              </p>
              <label className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]">
                <FileText className="h-3.5 w-3.5" />
                <span>{file ? "Change PDF" : "Browse PDF"}</span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    handleFileSelect(e.target.files?.[0] ?? null)
                  }
                />
              </label>
            </div>
          ) : (
            <div className="mt-5">
              <label
                htmlFor="resume-raw-text"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Paste Resume Content
              </label>
              <textarea
                id="resume-raw-text"
                rows={8}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your full resume text (Summary, Experience, Projects, Skills, Education)..."
                className="min-h-[140px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none"
              />
            </div>
          )}

          <label className="mt-5 flex items-start gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={consentConfirmed}
              onChange={(e) => setConsentConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[var(--border-subtle)] accent-[var(--accent-text)]"
            />
            <span>
              I confirm this is my resume (or I have permission to analyze it)
              and consent to AI processing for generating fixes.
            </span>
          </label>

          {error ? (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm font-medium text-red-700 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[var(--text-muted)]">
              Checks spelling, ATS structure, section gaps, bullet impact, and
              role-skill fit.
            </p>
            <button
              type="submit"
              disabled={isSubmitting || (!user && loginRequired)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent-mint)] px-5 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Auditing Resume...</span>
                </>
              ) : (
                <>
                  <Wrench className="h-4 w-4" />
                  <span>Analyze &amp; Fix Resume</span>
                </>
              )}
            </button>
          </div>
        </form>
      ) : null}

      {/* Results */}
      {result ? (
        <div className="mt-10 space-y-8">
          {/* 1. Overall Verdict & Top 3 Fixes */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                <Target className="h-4 w-4 text-[var(--accent-text)]" />
                <span>1. Overall Verdict &amp; Score</span>
              </h2>
              <span className="text-xs text-[var(--text-muted)]">
                Source: {result.meta.sourceType.toUpperCase()} ·{" "}
                {result.meta.targetRole || "General Software Engineering"}
              </span>
            </div>

            {/* Overall & ATS Percentage Score Cards */}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Overall Resume Score
                  </span>
                  <span className="font-mono text-xl font-bold text-[var(--accent-text)]">
                    {Math.round(result.overallVerdict.overallScore ?? 70)}%
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent-mint)] transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.max(0, Math.round(result.overallVerdict.overallScore ?? 70)))}%`,
                    }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    ATS Compatibility Score
                  </span>
                  <span className="font-mono text-xl font-bold text-[var(--accent-text)]">
                    {Math.round(result.atsCheck.atsScore ?? 70)}%
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.max(0, Math.round(result.atsCheck.atsScore ?? 70)))}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[var(--text-primary)]">
              {result.overallVerdict.summary}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">
                Role Alignment:
              </strong>{" "}
              {result.overallVerdict.targetRoleAlignment}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  Key Strengths
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-primary)]">
                  {result.overallVerdict.strengths.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Top 3 Fixes Right Now
                </h3>
                <ol className="mt-2 space-y-1.5 text-xs text-[var(--text-primary)]">
                  {result.overallVerdict.topThreeFixes.map((f, i) => (
                    <li key={i}>
                      <span className="font-mono font-semibold text-[var(--accent-text)]">
                        {i + 1}.
                      </span>{" "}
                      {f}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* 2. Spelling, Grammar & Consistency Fixes */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                <SpellCheck className="h-4 w-4 text-[var(--accent-text)]" />
                <span>2. Spelling, Grammar &amp; Consistency Fixes</span>
              </h2>
              <span className="text-xs text-[var(--text-muted)]">
                {result.spellingAndGrammarFixes.length} found
              </span>
            </div>

            {result.spellingAndGrammarFixes.length === 0 ? (
              <p className="mt-3 text-sm text-emerald-800 dark:text-emerald-300">
                No spelling or grammar mistakes detected in the extracted text.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {result.spellingAndGrammarFixes.map((fix, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="rounded bg-red-500/10 px-2 py-0.5 font-mono text-xs text-red-700 line-through dark:text-red-300">
                        {fix.original}
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">→</span>
                      <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                        {fix.corrected}
                      </span>
                    </div>
                    {fix.context ? (
                      <p className="mt-2 text-xs text-[var(--text-secondary)]">
                        Context: &ldquo;{fix.context}&rdquo;
                      </p>
                    ) : null}
                    {fix.reason ? (
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        {fix.reason}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. Bullet Point Rewrites (Before -> After) */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              3. Bullet Point Rewrites (Before → After)
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Weak or duty-only bullets rewritten for engineering impact. Replace
              any <code className="font-mono">[X%]</code> placeholders with your
              real numbers before sending.
            </p>

            <div className="mt-4 space-y-4">
              {result.bulletRewrites.map((b, idx) => {
                const copyKey = `bullet-${idx}`;
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                        {b.section}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(copyKey, b.improvedBullet)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        {copiedKey === copyKey ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <ClipboardCopy className="h-3.5 w-3.5" />
                            <span>Copy Fix</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-red-700 dark:text-red-300">
                        Original (Weakness: {b.issue})
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {b.originalBullet}
                      </p>
                    </div>

                    <div className="rounded-lg border border-[var(--accent-text)]/25 bg-[var(--accent-mint)]/15 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                        Improved Version
                      </p>
                      <p className="mt-1 text-xs font-medium text-[var(--text-primary)]">
                        {b.improvedBullet}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4. Section-by-Section Audit */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              4. Section-by-Section Audit
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {result.sectionBySectionAudit.map((sec, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {sec.section}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--accent-text)]">
                        {Math.round(sec.score ?? 65)}%
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                          getSectionStatusBadge(sec.status),
                        )}
                      >
                        {sec.status}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        (sec.score ?? 65) >= 80
                          ? "bg-emerald-500"
                          : (sec.score ?? 65) >= 55
                            ? "bg-amber-500"
                            : "bg-red-500",
                      )}
                      style={{
                        width: `${Math.min(100, Math.max(0, Math.round(sec.score ?? 65)))}%`,
                      }}
                    />
                  </div>

                  {sec.issues.length > 0 ? (
                    <div className="mt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                        Issues
                      </p>
                      <ul className="mt-1 space-y-1 text-xs text-[var(--text-secondary)]">
                        {sec.issues.map((issue, i) => (
                          <li key={i}>• {issue}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {sec.fixes.length > 0 ? (
                    <div className="mt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                        How to Fix
                      </p>
                      <ul className="mt-1 space-y-1 text-xs text-[var(--text-primary)]">
                        {sec.fixes.map((fix, i) => (
                          <li key={i}>• {fix}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </section>

          {/* 5. Skills & Target Role Optimization */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              5. Skills &amp; Role Optimization
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  Well-Supported Skills
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.skillsAndRoleOptimization.wellSupportedSkills.map(
                    (s) => (
                      <span
                        key={s}
                        className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-800 dark:text-emerald-300"
                      >
                        {s}
                      </span>
                    ),
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Missing / Weak Role Skills
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.skillsAndRoleOptimization.missingOrWeakRoleSkills.map(
                    (s) => (
                      <span
                        key={s}
                        className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs text-amber-800 dark:text-amber-300"
                      >
                        {s}
                      </span>
                    ),
                  )}
                </div>
              </div>
            </div>

            {result.skillsAndRoleOptimization.skillsSectionRewrite ? (
              <div className="mt-4 rounded-xl border border-[var(--accent-text)]/25 bg-[var(--bg-canvas)] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                    Recommended Skills Section Rewrite
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        "skills-rewrite",
                        result.skillsAndRoleOptimization.skillsSectionRewrite,
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {copiedKey === "skills-rewrite" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <ClipboardCopy className="h-3.5 w-3.5" />
                        <span>Copy Skills</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-2 whitespace-pre-line font-mono text-xs text-[var(--text-primary)]">
                  {result.skillsAndRoleOptimization.skillsSectionRewrite}
                </p>
              </div>
            ) : null}

            {result.skillsAndRoleOptimization.rolePositioningAdvice ? (
              <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">
                  Role Positioning Advice:
                </strong>{" "}
                {result.skillsAndRoleOptimization.rolePositioningAdvice}
              </p>
            ) : null}
          </section>

          {/* 6. ATS Check & Action Checklist */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
                <ShieldCheck className="h-4 w-4 text-[var(--accent-text)]" />
                <span>6. ATS &amp; Readability Check</span>
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {result.atsCheck.readabilitySummary}
              </p>
              {result.atsCheck.keywordGaps.length > 0 ? (
                <div className="mt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Keyword Gaps
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {result.atsCheck.keywordGaps.map((k) => (
                      <span
                        key={k}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-xs text-[var(--text-primary)]"
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
              {result.atsCheck.formattingIssues.length > 0 ? (
                <ul className="mt-4 space-y-1 text-xs text-[var(--text-secondary)]">
                  {result.atsCheck.formattingIssues.map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                </ul>
              ) : null}
            </section>

            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                7. Step-by-Step Fix Checklist
              </h2>
              <ol className="mt-3 space-y-3">
                {result.actionChecklist.map((item, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--accent-text)]">
                        STEP {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "rounded px-2 py-0.5 text-[10px] font-semibold uppercase",
                          item.priority === "High"
                            ? "bg-red-500/10 text-red-700 dark:text-red-300"
                            : "bg-amber-500/10 text-amber-800 dark:text-amber-300",
                        )}
                      >
                        {item.priority} Priority
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-[var(--text-primary)]">
                      {item.task}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Impact: {item.expectedImpact}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      ) : null}
    </main>
  );
}
