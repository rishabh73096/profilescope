"use client";

import { useState } from "react";
import { Download, ExternalLink, FileText, RefreshCw, ScanSearch } from "lucide-react";
import { GitHubIcon } from "@/components/profile/PlatformIcons";
import { cn } from "@/lib/utils";

interface DashboardHeaderProps {
  username: string;
  profileUrl: string;
  fetchedAt: string;
  cached: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
  onAnalyzeWithAi?: () => void;
  onViewReport?: () => void;
}

export function DashboardHeader({
  username,
  profileUrl,
  fetchedAt,
  cached,
  isRefreshing,
  onRefresh,
  onAnalyzeWithAi,
  onViewReport,
}: DashboardHeaderProps) {
  const [exportNotice, setExportNotice] = useState(false);

  const handleExportClick = () => {
    setExportNotice(true);
    window.setTimeout(() => setExportNotice(false), 3000);
  };

  return (
    <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)] sm:text-xl">
              GitHub Analytics Dashboard
            </h1>
            <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-xs text-[var(--text-secondary)]">
              @{username}
            </span>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Last fetched:{" "}
            <time dateTime={fetchedAt} className="font-mono text-[var(--text-secondary)]">
              {new Date(fetchedAt).toLocaleString()}
            </time>
            {cached ? (
              <span className="ml-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                Cached
              </span>
            ) : null}
          </p>
        </div>

        <div className="relative flex flex-wrap items-center gap-2.5">
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)]"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            <span>GitHub Profile</span>
            <ExternalLink className="h-3 w-3 text-[var(--text-secondary)]" />
          </a>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--text-primary)] disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
            />
            <span>{isRefreshing ? "Refreshing..." : "Refresh Data"}</span>
          </button>

          {onViewReport ? (
            <button
              type="button"
              onClick={onViewReport}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Unified Report</span>
            </button>
          ) : null}

          {onAnalyzeWithAi ? (
            <button
              type="button"
              onClick={onAnalyzeWithAi}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-mint)] px-3 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:opacity-90 cursor-pointer"
            >
              <ScanSearch className="h-3.5 w-3.5" />
              <span>AI Analysis</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleExportClick}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-mint)] border border-[var(--accent-text)] px-3 text-xs font-medium text-[var(--accent-text)] transition-colors hover:bg-[var(--accent-mint)] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Report</span>
          </button>

          {exportNotice ? (
            <div
              role="status"
              className="absolute top-11 right-0 z-30 w-64 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-secondary)] shadow-xl"
            >
              Report export (PDF/saved reports) is scheduled for a future
              milestone.
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
