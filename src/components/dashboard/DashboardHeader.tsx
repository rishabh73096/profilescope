"use client";

import { useState } from "react";
import { Download, ExternalLink, FileText, RefreshCw, Sparkles } from "lucide-react";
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
    <header className="border-b border-white/[0.06] bg-[#080B12]/80 px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg font-semibold tracking-tight text-[#F8FAFC] sm:text-xl">
              GitHub Analytics Dashboard
            </h1>
            <span className="rounded-md border border-white/[0.1] bg-[#111827] px-2 py-0.5 font-mono text-xs text-slate-300">
              @{username}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Last fetched:{" "}
            <time dateTime={fetchedAt} className="font-mono text-slate-300">
              {new Date(fetchedAt).toLocaleString()}
            </time>
            {cached ? (
              <span className="ml-2 rounded border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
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
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111827] px-3 text-xs font-medium text-slate-200 transition-colors hover:border-white/[0.2] hover:text-white"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            <span>GitHub Profile</span>
            <ExternalLink className="h-3 w-3 text-slate-400" />
          </a>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111827] px-3 text-xs font-medium text-slate-200 transition-colors hover:border-[#3B82F6]/50 hover:text-white disabled:opacity-50 cursor-pointer"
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
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111827] px-3 text-xs font-medium text-slate-200 transition-colors hover:border-white/[0.2] hover:text-white cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Unified Report</span>
            </button>
          ) : null}

          {onAnalyzeWithAi ? (
            <button
              type="button"
              onClick={onAnalyzeWithAi}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B82F6] px-3 text-xs font-medium text-white shadow-sm shadow-[#3B82F6]/20 transition-colors hover:bg-[#2563EB] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Analysis</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleExportClick}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B82F6]/15 border border-[#3B82F6]/30 px-3 text-xs font-medium text-blue-300 transition-colors hover:bg-[#3B82F6]/25 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Report</span>
          </button>

          {exportNotice ? (
            <div
              role="status"
              className="absolute top-11 right-0 z-30 w-64 rounded-lg border border-white/[0.1] bg-[#111827] px-3 py-2 text-xs text-slate-300 shadow-xl"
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
