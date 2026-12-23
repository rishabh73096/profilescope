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
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Activity Analytics
        </h2>
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {events.length} recent public events
        </span>
      </div>

      {/* Coverage & Limitation Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--text-secondary)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
        <p>
          Public events reflect recent accessible GitHub activity only (GitHub
          REST API returns up to recent public events and does not include
          private contributions or full contribution calendar history).
        </p>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
          No recent public GitHub events are available for this profile.
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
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
                    ? "border-[var(--accent-text)] bg-[var(--accent-mint)] text-[var(--accent-text)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Timeline */}
          {filteredTimeline.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--text-secondary)]">
              No events match the selected filter.
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {filteredTimeline.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                        {item.type}
                      </span>
                      <a
                        href={item.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-[var(--accent-text)] hover:underline"
                      >
                        <span>{item.repoName}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                  </div>

                  <time
                    dateTime={item.createdAt}
                    className="shrink-0 font-mono text-[11px] text-[var(--text-muted)]"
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
