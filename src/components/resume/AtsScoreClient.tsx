"use client";

import { useEffect, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileText,
  FileUp,
  Gauge,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  analyzeResumeRequest,
  fetchResumeQuota,
  ResumeApiClientError,
} from "@/lib/resume/api";
import { cn } from "@/lib/utils";
import type { ResumeAnalysisResponse, ResumeQuotaStatus } from "@/types/resume";

export function AtsScoreClient() {
  const { user, isLoading: authLoading } = useAuth();

  const [mode, setMode] = useState<"pdf" | "text">("pdf");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [consentConfirmed, setConsentConfirmed] = useState(false);

  const [quota, setQuota] = useState<ResumeQuotaStatus | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loginRequired, setLoginRequired] = useState(false);
  const [result, setResult] = useState<ResumeAnalysisResponse | null>(null);

  useEffect(() => {
    if (authLoading) return;
    fetchResumeQuota()
      .then((q) => {
        setQuota(q);
        setLoginRequired(q.requiresLogin);
      })
      .catch(() => {
        // Non-blocking
      });
  }, [authLoading, user]);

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
    handleFileSelect(e.dataTransfer.files?.[0] ?? null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!consentConfirmed) {
      setError("Please confirm consent before checking your ATS score.");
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
        jobDescription: jobDescription.trim() || undefined,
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
        setError("An unexpected error occurred while checking ATS score.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const atsScore = Math.min(
    100,
    Math.max(0, Math.round(result?.atsCheck.atsScore ?? 0)),
  );
  const overallScore = Math.min(
    100,
    Math.max(0, Math.round(result?.overallVerdict.overallScore ?? 0)),
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
            <Gauge className="h-3.5 w-3.5" />
            <span>ATS Compatibility Checker</span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Check Your Resume ATS Score
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-secondary)]">
            Test your resume against Applicant Tracking Systems (ATS) and an
            optional Job Description to see your ATS percentage, keyword gaps,
            and section-wise scores.
          </p>
        </div>

        <div className="shrink-0">
          {user ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Signed in · Unlimited ATS Checks</span>
            </span>
          ) : quota?.requiresLogin || loginRequired ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/10 px-3.5 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300">
              <Lock className="h-3.5 w-3.5" />
              <span>1 Free Check Used · Sign in for More</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <FileCheck2 className="h-3.5 w-3.5 text-[var(--accent-text)]" />
              <span>Free Trial: 1 Free ATS Check</span>
            </span>
          )}
        </div>
      </div>

      {/* Login gate */}
      {!user && loginRequired ? (
        <section className="mt-8 rounded-2xl border border-[var(--accent-text)]/40 bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Sign in to run more ATS score checks
              </h2>
              <p className="max-w-xl text-sm text-[var(--text-secondary)]">
                You have used your 1 free guest check. Sign in or create a free
                account for unlimited ATS scans and resume fixes.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:shrink-0">
              <Link
                href="/login?next=/dashboard/ats"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-[var(--accent-mint)] px-5 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90"
              >
                Sign In
              </Link>
              <Link
                href="/register?next=/dashboard/ats"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              >
                Create Account
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* Form */}
      {!(loginRequired && !user && !result) ? (
        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Upload Resume &amp; Optional Job Description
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

          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div>
              {mode === "pdf" ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={cn(
                    "flex h-full min-h-[210px] flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors",
                    isDragging
                      ? "border-[var(--accent-text)] bg-[var(--accent-mint)]/10"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]",
                  )}
                >
                  <FileUp className="h-8 w-8 text-[var(--accent-text)]" />
                  <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
                    {file ? file.name : "Drop your resume PDF here"}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Text-based PDF, max 5 MB
                  </p>
                  <label className="mt-4 inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]">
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
                <div>
                  <label
                    htmlFor="ats-resume-text"
                    className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Resume Text
                  </label>
                  <textarea
                    id="ats-resume-text"
                    rows={8}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste your full resume text..."
                    className="min-h-[180px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="ats-target-role"
                  className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Target Role (Optional)
                </label>
                <input
                  id="ats-target-role"
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Full-Stack Engineer, React Developer"
                  className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ats-job-description"
                  className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Job Description / JD (Optional — improves keyword match accuracy)
                </label>
                <textarea
                  id="ats-job-description"
                  rows={5}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description you are applying for..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <label className="mt-5 flex items-start gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={consentConfirmed}
              onChange={(e) => setConsentConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[var(--border-subtle)] accent-[var(--accent-text)]"
            />
            <span>
              I confirm this is my resume and consent to AI processing for ATS
              scoring.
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

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/dashboard/resume"
              className="text-xs font-medium text-[var(--accent-text)] hover:underline"
            >
              Need bullet rewrites &amp; spelling fixes? Open Full Resume Fixer →
            </Link>
            <button
              type="submit"
              disabled={isSubmitting || (!user && loginRequired)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent-mint)] px-5 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Calculating ATS Score...</span>
                </>
              ) : (
                <>
                  <Gauge className="h-4 w-4" />
                  <span>Check ATS Score</span>
                </>
              )}
            </button>
          </div>
        </form>
      ) : null}

      {/* ATS Results */}
      {result ? (
        <div className="mt-10 space-y-6">
          {/* Score Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  ATS Compatibility Score
                </span>
                <span className="font-mono text-3xl font-bold text-[var(--accent-text)]">
                  {atsScore}%
                </span>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    atsScore >= 80
                      ? "bg-emerald-500"
                      : atsScore >= 60
                        ? "bg-amber-500"
                        : "bg-red-500",
                  )}
                  style={{ width: `${atsScore}%` }}
                />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {result.atsCheck.readabilitySummary}
              </p>
            </section>

            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Overall Resume Score
                </span>
                <span className="font-mono text-3xl font-bold text-[var(--text-primary)]">
                  {overallScore}%
                </span>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-[var(--accent-mint)] transition-all duration-500"
                  style={{ width: `${overallScore}%` }}
                />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {result.overallVerdict.targetRoleAlignment}
              </p>
            </section>
          </div>

          {/* Keywords */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h2 className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                Matched Keywords ({result.atsCheck.matchedKeywords.length})
              </h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {result.atsCheck.matchedKeywords.length > 0 ? (
                  result.atsCheck.matchedKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-800 dark:text-emerald-300"
                    >
                      {kw}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">
                    No matched keywords highlighted.
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h2 className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                Missing Keywords / Gaps ({result.atsCheck.keywordGaps.length})
              </h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {result.atsCheck.keywordGaps.length > 0 ? (
                  result.atsCheck.keywordGaps.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-800 dark:text-amber-300"
                    >
                      {kw}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">
                    No major keyword gaps found.
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Section-by-Section % Breakdown */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--accent-text)]" />
              <span>Section-by-Section Score Breakdown</span>
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {result.sectionBySectionAudit.map((sec) => {
                const score = Math.min(100, Math.max(0, Math.round(sec.score ?? 65)));
                return (
                  <div
                    key={sec.section}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {sec.section}
                      </span>
                      <span className="font-mono text-sm font-bold text-[var(--accent-text)]">
                        {score}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          score >= 80
                            ? "bg-emerald-500"
                            : score >= 55
                              ? "bg-amber-500"
                              : "bg-red-500",
                        )}
                        style={{ width: `${score}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-[var(--text-secondary)]">
                      {sec.fixes[0] || sec.issues[0] || sec.status}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Formatting Issues & Next Step */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              How to Boost Your ATS Score
            </h2>
            <ul className="mt-3 space-y-2 text-xs text-[var(--text-secondary)]">
              {result.overallVerdict.topThreeFixes.map((f, i) => (
                <li key={i}>
                  <span className="font-mono font-semibold text-[var(--accent-text)]">
                    0{i + 1}.
                  </span>{" "}
                  {f}
                </li>
              ))}
              {result.atsCheck.formattingIssues.map((f, i) => (
                <li key={`fmt-${i}`}>• {f}</li>
              ))}
            </ul>
            <div className="mt-5">
              <Link
                href="/dashboard/resume"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-mint)] px-5 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90"
              >
                <span>Open Full Resume Fixer &amp; Bullet Rewriter</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}
