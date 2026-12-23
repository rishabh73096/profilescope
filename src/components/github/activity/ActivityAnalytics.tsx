"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Info } from "lucide-react";
import { ActivityChart } from "@/components/charts/ActivityChart";
import {
  buildActivityDailySeries,
  buildActivityTimeline,
} from "@/lib/github/aggregations";
import { cn } from "@/lib/utils";
import type { ActivityCategory } from "@/types/analytics";
import type { NormalizedGitHubEvent } from "@/types/github";

interface ActivityAnalyticsProps {
  events: NormalizedGitHubEvent[];
}

const FILTER_OPTIONS: { id: ActivityCategory; label: string }[] = [
  { id: "all", label: "All events" },
  { id: "push", label: "Push events" },
  { id: "pull_request", label: "Pull requests" },
  { id: "issues", label: "Issues" },
  { id: "repository", label: "Repository events" },
];

export function ActivityAnalytics({ events }: ActivityAnalyticsProps) {
  const [category, setCategory] = useState<ActivityCategory>("all");

  const timeline = useMemo(() => buildActivityTimeline(events), [events]);
  const dailySeries = useMemo(
    () => buildActivityDailySeries(events),
    [events],
  );

  const filteredTimeline = useMemo(
    () =>
      category === "all"
        ? timeline
        : timeline.filter((item) => item.category === category),
    [timeline, category],
  );

  return (
    <section id="section-activity" className="scroll-mt-20 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-[#F8FAFC]">
          Activity Analytics
        </h2>
        <span className="font-mono text-xs text-slate-400">
          {events.length} recent public events
        </span>
      </div>

      {/* Coverage & Limitation Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#111827]/50 px-4 py-3 text-xs text-slate-400">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" />
        <p>
          Public events reflect recent accessible GitHub activity only (GitHub
          REST API returns up to recent public events and does not include
          private contributions or full contribution calendar history).
        </p>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#111827]/60 p-8 text-center text-sm text-slate-400">
          No recent public GitHub events are available for this profile.
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-white/[0.08] bg-[#111827]/70 p-6">
            <h3 className="mb-3 text-sm font-semibold text-[#F8FAFC]">
              Recent Public Event Cadence
            </h3>
            <ActivityChart data={dailySeries} />
          </div>

          {/* Event Category Filter */}
          <div className="flex flex-wrap gap-2">
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setCategory(option.id)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  category === option.id
                    ? "border-[#3B82F6]/40 bg-[#3B82F6]/15 text-blue-300"
                    : "border-white/[0.08] bg-[#111827]/60 text-slate-400 hover:text-slate-200",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Timeline */}
          {filteredTimeline.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.08] bg-[#111827]/60 p-6 text-center text-sm text-slate-400">
              No events match the selected filter.
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-[#111827]/65">
              {filteredTimeline.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-white/[0.1] bg-[#080B12] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        {item.type}
                      </span>
                      <a
                        href={item.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-blue-300 hover:underline"
                      >
                        <span>{item.repoName}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-300">
                      {item.description}
                    </p>
                  </div>

                  <time
                    dateTime={item.createdAt}
                    className="shrink-0 font-mono text-[11px] text-slate-500"
                  >
                    {new Date(item.createdAt).toLocaleString()}
                  </time>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
