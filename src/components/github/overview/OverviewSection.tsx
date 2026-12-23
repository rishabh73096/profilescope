"use client";

import {
  Archive,
  BookOpen,
  GitFork,
  GitBranch,
  Star,
  Users,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { RepositoryBarChart } from "@/components/charts/RepositoryBarChart";
import type {
  OverviewMetrics,
  RepositoryDistributionItem,
} from "@/types/analytics";

interface OverviewSectionProps {
  metrics: OverviewMetrics;
  distribution: RepositoryDistributionItem[];
}

export function OverviewSection({
  metrics,
  distribution,
}: OverviewSectionProps) {
  const barData = distribution.map((d) => ({
    name: d.name,
    value: d.count,
    fill: d.fill,
  }));

  return (
    <section id="section-overview" className="scroll-mt-20 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-[#F8FAFC]">
          Overview Analytics
        </h2>
        <span className="font-mono text-xs text-slate-400">
          Calculated from {metrics.analyzedReposCount} analyzed repositories
        </span>
      </div>

      {/* 8 Summary Metrics */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <StatCard
          label="Public Repositories"
          value={metrics.publicRepos}
          icon={<BookOpen className="h-4 w-4 text-[#3B82F6]" />}
        />
        <StatCard
          label="Total Stars Received"
          value={metrics.totalStars}
          sublabel="Across analyzed repos"
          icon={<Star className="h-4 w-4 text-amber-400" />}
        />
        <StatCard
          label="Total Forks Received"
          value={metrics.totalForks}
          sublabel="Across analyzed repos"
          icon={<GitFork className="h-4 w-4 text-[#8B5CF6]" />}
        />
        <StatCard
          label="Followers"
          value={metrics.followers}
          icon={<Users className="h-4 w-4 text-[#3B82F6]" />}
        />
        <StatCard
          label="Following"
          value={metrics.following}
          icon={<Users className="h-4 w-4 text-slate-400" />}
        />
        <StatCard
          label="Original Repositories"
          value={metrics.originalRepos}
          icon={<GitBranch className="h-4 w-4 text-[#3B82F6]" />}
        />
        <StatCard
          label="Forked Repositories"
          value={metrics.forkedRepos}
          icon={<GitFork className="h-4 w-4 text-[#8B5CF6]" />}
        />
        <StatCard
          label="Archived Repositories"
          value={metrics.archivedRepos}
          icon={<Archive className="h-4 w-4 text-slate-400" />}
        />
      </div>

      {/* Repository Distribution Visualization */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#111827]/70 p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">
              Repository Distribution
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Breakdown of active original, forked, and archived repositories
            </p>
          </div>
          {metrics.publicRepos > metrics.analyzedReposCount ? (
            <span className="font-mono text-[11px] text-slate-400">
              Showing latest {metrics.analyzedReposCount} of{" "}
              {metrics.publicRepos} public repos
            </span>
          ) : null}
        </div>

        <RepositoryBarChart
          data={barData}
          valueLabel="Repositories"
          ariaLabel="Bar chart of repository distribution across original, forked, and archived repositories"
          emptyMessage="No public repositories available to display distribution."
        />
      </div>
    </section>
  );
}
