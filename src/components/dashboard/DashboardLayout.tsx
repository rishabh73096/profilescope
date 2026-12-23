"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, ScanSearch } from "lucide-react";
import { saveAnalysisInputToSession } from "@/lib/analysis/api";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { ProfileHeader } from "@/components/dashboard/ProfileHeader";
import { ActivityAnalytics } from "@/components/github/activity/ActivityAnalytics";
import { DeveloperInsightsSection } from "@/components/github/insights/DeveloperInsightsSection";
import { LanguageAnalytics } from "@/components/github/languages/LanguageAnalytics";
import { OverviewSection } from "@/components/github/overview/OverviewSection";
import { TopRepositoriesSection } from "@/components/github/overview/TopRepositoriesSection";
import { RepositoryExplorer } from "@/components/github/repositories/RepositoryExplorer";
import {
  fetchGitHubProfileAnalysis,
  GitHubApiClientError,
  loadGitHubPreviewFromSession,
  saveGitHubPreviewToSession,
} from "@/lib/github-api";
import {
  computeLanguageStats,
  computeOverviewMetrics,
  computeRepositoryDistribution,
} from "@/lib/github/aggregations";
import { generateDeveloperInsights } from "@/lib/github/analytics";
import type { DashboardSectionId } from "@/types/analytics";
import type { NormalizedGitHubAnalysis } from "@/types/github";

interface DashboardLayoutProps {
  username: string;
}

export function DashboardLayout({ username }: DashboardLayoutProps) {
  const router = useRouter();
  const [data, setData] = useState<NormalizedGitHubAnalysis | null>(() => {
    const cached = loadGitHubPreviewFromSession(username);
    // Only reuse session data if it includes forks (M3 dashboard dataset)
    return cached && cached.repositoryPagination.includeForks ? cached : null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(() => {
    const cached = loadGitHubPreviewFromSession(username);
    return !(cached && cached.repositoryPagination.includeForks);
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] =
    useState<DashboardSectionId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (data) return;

    let cancelled = false;
    fetchGitHubProfileAnalysis(username, {
      perPage: 100,
      includeForks: true,
    })
      .then((analysis) => {
        if (cancelled) return;
        saveGitHubPreviewToSession(analysis);
        setData(analysis);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof GitHubApiClientError
            ? err.message
            : "Failed to load GitHub analytics data.",
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [username, data]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setError(null);
    try {
      const fresh = await fetchGitHubProfileAnalysis(username, {
        perPage: 100,
        includeForks: true,
        refresh: true,
      });
      saveGitHubPreviewToSession(fresh);
      setData(fresh);
    } catch (err) {
      setError(
        err instanceof GitHubApiClientError
          ? err.message
          : "Unable to refresh GitHub analytics.",
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  const metrics = useMemo(
    () => (data ? computeOverviewMetrics(data) : null),
    [data],
  );

  const distribution = useMemo(
    () => (metrics ? computeRepositoryDistribution(metrics) : []),
    [metrics],
  );

  const languageSummary = useMemo(
    () => (data ? computeLanguageStats(data) : { stats: [], totalBytes: 0 }),
    [data],
  );

  const insights = useMemo(
    () =>
      data && metrics
        ? generateDeveloperInsights(data, metrics, languageSummary.stats)
        : [],
    [data, metrics, languageSummary.stats],
  );

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--accent-text)]" />
        <p className="mt-4 text-sm text-[var(--text-secondary)]">
          Loading GitHub analytics for{" "}
          <span className="font-mono text-white">@{username}</span>...
        </p>
      </div>
    );
  }

  if (!data || !metrics) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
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
                  Unable to load GitHub dashboard
                </h1>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  {error || "No GitHub profile data could be retrieved."}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="rounded-lg bg-[var(--accent-mint)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 cursor-pointer"
                  >
                    Retry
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
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] lg:flex">
      <DashboardSidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onToggleMobile={() => setMobileMenuOpen((prev) => !prev)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          username={data.profile.username}
          profileUrl={data.profile.profileUrl}
          fetchedAt={data.meta.fetchedAt}
          cached={data.meta.cached}
          isRefreshing={isRefreshing}
          onRefresh={handleRefresh}
          onAnalyzeWithAi={() => {
            const profileId = `github-${data.profile.username.toLowerCase()}`;
            saveAnalysisInputToSession(profileId, { github: data });
            router.push(`/dashboard/analysis/${encodeURIComponent(profileId)}`);
          }}
          onViewReport={() => {
            const profileId = `github-${data.profile.username.toLowerCase()}`;
            saveAnalysisInputToSession(profileId, { github: data });
            router.push(`/dashboard/report/${encodeURIComponent(profileId)}`);
          }}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-12 px-4 py-8 sm:px-6 lg:px-8">
          {error ? (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-800 dark:text-amber-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
              <span>{error}</span>
            </div>
          ) : null}

          <ProfileHeader profile={data.profile} />

          <section className="flex flex-col gap-4 rounded-2xl border border-[var(--accent-text)]/35 bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                <ScanSearch className="h-3.5 w-3.5" />
                <span>AI Profile Audit</span>
              </div>
              <h2 className="text-base font-semibold text-[var(--text-primary)] sm:text-lg">
                Get a 20+ Year Principal Engineer Review
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Go beyond raw GitHub stats — uncover point-by-point profile gaps,
                engineering weaknesses, and exact steps to fix them.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const profileId = `github-${data.profile.username.toLowerCase()}`;
                saveAnalysisInputToSession(profileId, { github: data });
                router.push(`/dashboard/analysis/${encodeURIComponent(profileId)}`);
              }}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent-mint)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90 cursor-pointer"
            >
              <span>Analyze Gaps &amp; Fixes</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </section>

          <OverviewSection metrics={metrics} distribution={distribution} />

          <RepositoryExplorer repositories={data.repositories} />

          <LanguageAnalytics
            stats={languageSummary.stats}
            totalBytes={languageSummary.totalBytes}
          />

          <ActivityAnalytics events={data.recentEvents} />

          <TopRepositoriesSection repositories={data.repositories} />

          <DeveloperInsightsSection insights={insights} />

          {data.meta.dataAvailability.warnings.length > 0 ? (
            <section className="rounded-xl border border-amber-500/20 bg-[var(--bg-surface)] p-4 text-xs text-amber-800 dark:text-amber-300">
              <p className="font-medium">API Availability Notices</p>
              <ul className="mt-2 space-y-1 text-amber-800 dark:text-amber-200/80">
                {data.meta.dataAvailability.warnings.map((warning) => (
                  <li key={warning}>• {warning}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </main>
      </div>
    </div>
  );
}
