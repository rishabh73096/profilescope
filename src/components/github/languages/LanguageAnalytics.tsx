"use client";

import { LanguageDonutChart } from "@/components/charts/LanguageDonutChart";
import { RepositoryBarChart } from "@/components/charts/RepositoryBarChart";
import type { LanguageStat } from "@/types/analytics";

interface LanguageAnalyticsProps {
  stats: LanguageStat[];
  totalBytes: number;
}

export function LanguageAnalytics({
  stats,
  totalBytes,
}: LanguageAnalyticsProps) {
  const topBarData = stats.slice(0, 7).map((item) => ({
    name: item.name,
    value: item.bytes,
    fill: item.color,
  }));

  return (
    <section id="section-languages" className="scroll-mt-20 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Language Analytics
        </h2>
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          Total measured: {totalBytes.toLocaleString()} bytes
        </span>
      </div>

      {stats.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
          No valid programming language byte counts were returned for the
          analyzed repositories.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
                Language Distribution
              </h3>
              <LanguageDonutChart data={stats} />
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
                Top Languages by Byte Volume
              </h3>
              <RepositoryBarChart
                data={topBarData}
                layout="vertical"
                valueLabel="Bytes"
                ariaLabel="Horizontal bar chart of top programming languages by byte count"
              />
            </div>
          </div>

          {/* Language Breakdown Table */}
          <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  <th className="px-4 py-3 font-medium">Language</th>
                  <th className="px-4 py-3 text-right font-medium">
                    Byte Count
                  </th>
                  <th className="px-4 py-3 text-right font-medium">Share</th>
                  <th className="px-4 py-3 text-right font-medium">
                    Repositories
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {stats.map((lang) => (
                  <tr key={lang.name}>
                    <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: lang.color }}
                        />
                        {lang.name}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[var(--text-secondary)]">
                      {lang.bytes.toLocaleString()} B
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[var(--text-primary)]">
                      {lang.percentage.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[var(--text-secondary)]">
                      {lang.repoCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-[var(--text-muted)]">
            Language percentages reflect byte volume across analyzed
            repositories (`languageBytes / totalLanguageBytes × 100`) and do
            not represent developer skill proficiency.
          </p>
        </>
      )}
    </section>
  );
}
