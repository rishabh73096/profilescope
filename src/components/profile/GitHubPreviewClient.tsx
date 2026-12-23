"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  ExternalLink,
  GitFork,
  Globe,
  Loader2,
  MapPin,
  Star,
  Users,
  BookOpen,
} from "lucide-react";
import { GitHubIcon } from "@/components/profile/PlatformIcons";
import {
  fetchGitHubProfileAnalysis,
  GitHubApiClientError,
  loadGitHubPreviewFromSession,
  saveGitHubPreviewToSession,
} from "@/lib/github-api";
import type { NormalizedGitHubAnalysis } from "@/types/github";

interface GitHubPreviewClientProps {
  username: string;
}

export function GitHubPreviewClient({ username }: GitHubPreviewClientProps) {
  const [data, setData] = useState<NormalizedGitHubAnalysis | null>(() =>
    loadGitHubPreviewFromSession(username),
  );
  const [isLoading, setIsLoading] = useState<boolean>(() => !loadGitHubPreviewFromSession(username));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (data) {
      return;
    }

    let cancelled = false;

    fetchGitHubProfileAnalysis(username)
      .then((analysis) => {
        if (cancelled) return;
        saveGitHubPreviewToSession(analysis);
        setData(analysis);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof GitHubApiClientError) {
          setError(err.message);
        } else {
          setError("Unable to load GitHub profile data.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [username, data]);

  if (isLoading) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center px-4 py-28 text-center sm:px-6 lg:px-8">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--accent-text)]" />
        <p className="mt-4 text-sm text-[var(--text-secondary)]">
          Fetching public GitHub profile data for{" "}
          <span className="font-mono text-white">@{username}</span>...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to ProfileScope</span>
        </Link>

        <div className="mt-6 rounded-2xl border border-red-500/30 bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            <div>
              <h1 className="text-lg font-semibold text-[var(--text-primary)]">
                Unable to load GitHub profile
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {error || "No profile data was returned for this username."}
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--accent-mint)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:opacity-90"
              >
                Try another profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { profile, repositories, languages, recentEvents, meta } = data;
  const languageEntries = Object.entries(languages.totalBytes).sort(
    ([, a], [, b]) => b - a,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Analyze another profile</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-[var(--accent-text)] bg-[var(--accent-mint)] px-2.5 py-1 font-mono text-[var(--accent-text)]">
            M2 Raw Data Preview
          </span>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[var(--text-secondary)]">
            {meta.cached ? "Cached response" : "Live GitHub REST API"}
          </span>
        </div>
      </div>

      {/* Profile Header Card */}
      <section className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={profile.avatarUrl}
            alt={`${profile.name || profile.username} GitHub avatar`}
            width={88}
            height={88}
            className="h-22 w-22 shrink-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] object-cover"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {profile.name || profile.username}
                </h1>
                <p className="mt-0.5 font-mono text-sm text-[var(--text-secondary)]">
                  @{profile.username}
                </p>
              </div>

              <a
                href={profile.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)]"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>View on GitHub</span>
                <ExternalLink className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              </a>
            </div>

            {profile.bio ? (
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                {profile.bio}
              </p>
            ) : (
              <p className="mt-4 text-sm italic text-[var(--text-muted)]">
                No public bio provided.
              </p>
            )}

            {/* Metadata row */}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                {profile.company ?? "Company not listed"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                {profile.location ?? "Location not listed"}
              </span>
              {profile.website ? (
                <a
                  href={
                    profile.website.startsWith("http")
                      ? profile.website
                      : `https://${profile.website}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[var(--accent-text)] hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>{profile.website}</span>
                </a>
              ) : null}
            </div>
          </div>
        </div>

        {/* Raw counts strip */}
        <div className="mt-7 grid grid-cols-3 gap-3 border-t border-[var(--border-subtle)] pt-6">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Users className="h-3.5 w-3.5 text-[var(--accent-text)]" />
              <span>Followers</span>
            </div>
            <p className="mt-1.5 font-mono text-xl font-semibold text-[var(--text-primary)]">
              {profile.followers.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Users className="h-3.5 w-3.5 text-[var(--accent-text)]" />
              <span>Following</span>
            </div>
            <p className="mt-1.5 font-mono text-xl font-semibold text-[var(--text-primary)]">
              {profile.following.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent-text)]" />
              <span>Public Repos</span>
            </div>
            <p className="mt-1.5 font-mono text-xl font-semibold text-[var(--text-primary)]">
              {profile.publicRepos.toLocaleString()}
            </p>
          </div>
        </div>
      </section>

      {/* Raw Language Byte Counts (if available) */}
      <section className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Repository Languages (Raw Byte Counts)
          </h2>
          <span className="font-mono text-xs text-[var(--text-secondary)]">
            Status: {meta.dataAvailability.languages}
          </span>
        </div>

        {languageEntries.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {languageEntries.map(([language, bytes]) => (
              <div
                key={language}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
              >
                <span className="font-medium text-[var(--text-primary)]">{language}</span>
                <span className="font-mono text-[var(--text-secondary)]">
                  {bytes.toLocaleString()} B
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            No public repository language byte counts available.
          </p>
        )}
      </section>

      {/* Recent Repositories */}
      <section className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Recent Public Repositories
          </h2>
          <p className="font-mono text-xs text-[var(--text-secondary)]">
            Showing {repositories.length} non-forked repositories (sorted by
            updated)
          </p>
        </div>

        {repositories.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
            No public non-forked repositories found on this page.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {repositories.map((repo) => (
              <article
                key={repo.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-subtle)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <a
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)]"
                    >
                      <span className="break-all">{repo.name}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                    </a>

                    {repo.archived ? (
                      <span className="shrink-0 rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-800 dark:text-amber-300">
                        Archived
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {repo.description ?? "No description provided."}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
                  {repo.language ? (
                    <span className="font-mono text-[var(--text-secondary)]">
                      {repo.language}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    {repo.stargazersCount.toLocaleString()}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitFork className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    {repo.forksCount.toLocaleString()}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Recent Events & Availability Footer Note */}
      <section className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-xs text-[var(--text-secondary)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            Recent public events retrieved:{" "}
            <strong className="font-mono text-[var(--text-primary)]">
              {recentEvents.length}
            </strong>{" "}
            (reflects recent accessible activity only, not full contribution
            history)
          </span>
          <span className="font-mono text-[var(--text-muted)]">
            Fetched: {new Date(meta.fetchedAt).toLocaleString()}
          </span>
        </div>

        {meta.dataAvailability.warnings.length > 0 ? (
          <ul className="mt-3 space-y-1 border-t border-[var(--border-subtle)] pt-3 text-amber-800 dark:text-amber-300">
            {meta.dataAvailability.warnings.map((warning) => (
              <li key={warning}>• {warning}</li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}
