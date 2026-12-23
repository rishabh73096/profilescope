"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  Check,
  GitCompare,
  ListChecks,
  Loader2,
  Minus,
  ShieldCheck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "@/components/auth/AuthProvider";
import { PlatformIndicator } from "@/components/profile/PlatformIndicator";
import { loadLatestSourcesFromSession } from "@/lib/analysis/api";
import { AuthApiError, saveComparisonRecord } from "@/lib/auth/api";
import {
  CompareApiClientError,
  compareProfilesRequest,
  type CompareSlotPayload,
} from "@/lib/compare/api";
import { detectProfileUrl } from "@/lib/profile-detector";
import type { CompareProfilesResponse } from "@/types/compare";

type SlotSourceMode = "url" | "session_linkedin" | "session_combined";

export function ProfileCompareClient() {
  const router = useRouter();
  const { user } = useAuth();
  const latestSession = loadLatestSourcesFromSession();

  const [modeA, setModeA] = useState<SlotSourceMode>("url");
  const [urlA, setUrlA] = useState("");
  const [modeB, setModeB] = useState<SlotSourceMode>("url");
  const [urlB, setUrlB] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompareProfilesResponse | null>(null);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const handleSaveComparison = async () => {
    if (!result) return;
    if (!user) {
      router.push("/login?next=/dashboard/compare");
      return;
    }
    setSaveMsg(null);
    try {
      await saveComparisonRecord({
        profileALabel: result.profileA.fullName,
        profileBLabel: result.profileB.fullName,
        comparisonPayload: result,
        sourceAvailability: {
          profileA: result.sourcesAndLimitations.sourcesA,
          profileB: result.sourcesAndLimitations.sourcesB,
        },
      });
      setSaveMsg("Comparison saved to your dashboard.");
    } catch (err) {
      setError(
        err instanceof AuthApiError ? err.message : "Failed to save comparison.",
      );
    }
  };

  const detectionA = detectProfileUrl(urlA);
  const detectionB = detectProfileUrl(urlB);

  const resolveSlotPayload = (
    label: string,
    mode: SlotSourceMode,
    rawUrl: string,
    detection: ReturnType<typeof detectProfileUrl>,
  ): CompareSlotPayload => {
    if (mode === "session_linkedin") {
      if (!latestSession.linkedin) {
        throw new Error(
          `${label}: No imported LinkedIn profile found in this session. Import one first.`,
        );
      }
      return {
        platform: "linkedin",
        linkedinData: latestSession.linkedin,
      };
    }

    if (mode === "session_combined") {
      if (!latestSession.github && !latestSession.linkedin) {
        throw new Error(`${label}: No session profile data available.`);
      }
      return {
        platform: "combined",
        githubData: latestSession.github ?? null,
        linkedinData: latestSession.linkedin ?? null,
      };
    }

    if (!rawUrl.trim()) {
      throw new Error(`${label}: Enter a GitHub profile URL.`);
    }

    if (detection.status !== "valid" || !detection.username) {
      throw new Error(
        `${label}: ${detection.errorMessage || "Invalid profile URL."}`,
      );
    }

    if (detection.platform === "linkedin") {
      if (
        latestSession.linkedin &&
        latestSession.linkedin.basic.profileUrl
          ?.toLowerCase()
          .includes(detection.username.toLowerCase())
      ) {
        return {
          platform: "linkedin",
          url: detection.normalizedUrl ?? undefined,
          linkedinData: latestSession.linkedin,
        };
      }
      throw new Error(
        `${label}: LinkedIn URLs require importing the PDF or manual profile first. Use "Import LinkedIn" or select your imported session profile.`,
      );
    }

    return {
      platform: "github",
      url: detection.normalizedUrl ?? undefined,
      username: detection.username,
    };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    let payloadA: CompareSlotPayload;
    let payloadB: CompareSlotPayload;
    try {
      payloadA = resolveSlotPayload("Profile A", modeA, urlA, detectionA);
      payloadB = resolveSlotPayload("Profile B", modeB, urlB, detectionB);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid comparison input.");
      return;
    }

    setIsLoading(true);
    try {
      const comparison = await compareProfilesRequest({
        profileA: payloadA,
        profileB: payloadB,
        includeAi: true,
      });
      setResult(comparison);
    } catch (err) {
      setError(
        err instanceof CompareApiClientError
          ? err.message
          : "Failed to compare profiles.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const githubBarData =
    result?.githubComparison.comparable &&
    result.profileA.githubMetrics &&
    result.profileB.githubMetrics
      ? [
          {
            metric: "Public Repos",
            [result.profileA.fullName]: result.profileA.githubMetrics.publicRepos,
            [result.profileB.fullName]: result.profileB.githubMetrics.publicRepos,
          },
          {
            metric: "Total Stars",
            [result.profileA.fullName]: result.profileA.githubMetrics.totalStars,
            [result.profileB.fullName]: result.profileB.githubMetrics.totalStars,
          },
          {
            metric: "Total Forks",
            [result.profileA.fullName]: result.profileA.githubMetrics.totalForks,
            [result.profileB.fullName]: result.profileB.githubMetrics.totalForks,
          },
          {
            metric: "Followers",
            [result.profileA.fullName]: result.profileA.githubMetrics.followers,
            [result.profileB.fullName]: result.profileB.githubMetrics.followers,
          },
        ]
      : [];

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Profile Search</span>
        </Link>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Compare Professional Profiles
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Compare GitHub developers, imported LinkedIn profiles, or combined
              profiles side-by-side using verified evidence.
            </p>
          </div>
          <Link
            href="/dashboard/linkedin/import"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-subtle)]"
          >
            Import LinkedIn Profile
          </Link>
        </div>
      </div>

      {/* Comparison Input Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Profile A */}
          <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wider text-[var(--accent-text)] uppercase">
                Profile A
              </span>
              <select
                value={modeA}
                onChange={(e) => setModeA(e.target.value as SlotSourceMode)}
                aria-label="Profile A source mode"
                className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
              >
                <option value="url">Enter Profile URL</option>
                {latestSession.linkedin ? (
                  <option value="session_linkedin">
                    Imported LinkedIn ({latestSession.linkedin.basic.fullName || "Session"})
                  </option>
                ) : null}
                {latestSession.github && latestSession.linkedin ? (
                  <option value="session_combined">
                    Session Combined (GitHub + LinkedIn)
                  </option>
                ) : null}
              </select>
            </div>

            {modeA === "url" ? (
              <div className="space-y-2">
                <input
                  type="url"
                  value={urlA}
                  onChange={(e) => setUrlA(e.target.value)}
                  placeholder="https://github.com/username"
                  aria-label="Profile A URL"
                  className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none"
                />
                <PlatformIndicator detection={detectionA} />
              </div>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                Using imported session data for Profile A.
              </p>
            )}
          </div>

          {/* Profile B */}
          <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wider text-[var(--accent-text)] uppercase">
                Profile B
              </span>
              <select
                value={modeB}
                onChange={(e) => setModeB(e.target.value as SlotSourceMode)}
                aria-label="Profile B source mode"
                className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
              >
                <option value="url">Enter Profile URL</option>
                {latestSession.linkedin ? (
                  <option value="session_linkedin">
                    Imported LinkedIn ({latestSession.linkedin.basic.fullName || "Session"})
                  </option>
                ) : null}
                {latestSession.github && latestSession.linkedin ? (
                  <option value="session_combined">
                    Session Combined (GitHub + LinkedIn)
                  </option>
                ) : null}
              </select>
            </div>

            {modeB === "url" ? (
              <div className="space-y-2">
                <input
                  type="url"
                  value={urlB}
                  onChange={(e) => setUrlB(e.target.value)}
                  placeholder="https://github.com/username"
                  aria-label="Profile B URL"
                  className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                />
                <PlatformIndicator detection={detectionB} />
              </div>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                Using imported session data for Profile B.
              </p>
            )}
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-mint)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Comparing Profiles...</span>
              </>
            ) : (
              <>
                <GitCompare className="h-4 w-4" />
                <span>Compare Profiles</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Comparison Results */}
      {result ? (
        <div className="space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {saveMsg ? (
              <p className="text-xs text-emerald-800 dark:text-emerald-300">{saveMsg}</p>
            ) : (
              <span className="text-xs text-[var(--text-secondary)]">
                Save this comparison to revisit it later from your dashboard.
              </span>
            )}
            <button
              type="button"
              onClick={handleSaveComparison}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-subtle)] cursor-pointer"
            >
              <Bookmark className="h-3.5 w-3.5 text-[var(--accent-text)]" />
              <span>{user ? "Save Comparison" : "Sign in to Save Comparison"}</span>
            </button>
          </div>
          {/* Header & Overview Comparison */}
          <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[
              { side: result.profileA, accent: "border-[var(--accent-text)]" },
              { side: result.profileB, accent: "border-[var(--border-subtle)]" },
            ].map(({ side, accent }) => (
              <div
                key={side.label}
                className={`rounded-2xl border ${accent} bg-[var(--bg-surface)] p-6`}
              >
                <div className="flex items-start gap-4">
                  {side.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={side.avatarUrl}
                      alt={side.fullName}
                      width={56}
                      height={56}
                      className="h-14 w-14 rounded-xl border border-[var(--border-subtle)] object-cover"
                    />
                  ) : null}
                  <div>
                    <span className="font-mono text-[11px] text-[var(--text-secondary)] uppercase">
                      {side.label} · {side.mode.replace("_", " ")}
                    </span>
                    <h2 className="mt-0.5 text-lg font-semibold text-[var(--text-primary)]">
                      {side.fullName}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {side.headline ?? "Headline not available"}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Role: {side.currentRole ?? "Not available"} · Location:{" "}
                      {side.location ?? "Not available"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* Skills Comparison */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Technical Skills Comparison
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  Common Skills ({result.skillsComparison.commonSkills.length})
                </p>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  {result.skillsComparison.commonSkills.join(", ") || "None"}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <p className="text-xs font-semibold text-[var(--accent-text)]">
                  Unique to {result.profileA.fullName} (
                  {result.skillsComparison.uniqueToA.length})
                </p>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  {result.skillsComparison.uniqueToA.join(", ") || "None"}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <p className="text-xs font-semibold text-[var(--accent-text)]">
                  Unique to {result.profileB.fullName} (
                  {result.skillsComparison.uniqueToB.length})
                </p>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  {result.skillsComparison.uniqueToB.join(", ") || "None"}
                </p>
              </div>
            </div>

            {result.skillsComparison.rows.length > 0 ? (
              <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                      <th className="px-4 py-3 font-medium">Skill</th>
                      <th className="px-4 py-3 font-medium">
                        {result.profileA.fullName}
                      </th>
                      <th className="px-4 py-3 font-medium">
                        {result.profileB.fullName}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {result.skillsComparison.rows.slice(0, 25).map((row) => (
                      <tr key={row.skill}>
                        <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">
                          {row.skill}
                        </td>
                        <td className="px-4 py-2.5 text-[var(--text-secondary)]">
                          {row.inA ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
                              <Check className="h-3.5 w-3.5" />
                              <span className="text-[var(--text-secondary)]">
                                {row.sourceA}
                              </span>
                            </span>
                          ) : (
                            <Minus className="h-3.5 w-3.5 text-slate-600" />
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-[var(--text-secondary)]">
                          {row.inB ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
                              <Check className="h-3.5 w-3.5" />
                              <span className="text-[var(--text-secondary)]">
                                {row.sourceB}
                              </span>
                            </span>
                          ) : (
                            <Minus className="h-3.5 w-3.5 text-slate-600" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </section>

          {/* GitHub Comparison */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              GitHub Analytics Comparison
            </h2>

            {!result.githubComparison.comparable ? (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
                {result.githubComparison.reason}
              </div>
            ) : (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={githubBarData}>
                      <CartesianGrid
                        stroke="var(--border-subtle)"
                        strokeDasharray="3 3"
                      />
                      <XAxis
                        dataKey="metric"
                        stroke="#64748B"
                        tick={{ fill: "var(--text-primary)", fontSize: 12 }}
                      />
                      <YAxis
                        stroke="#64748B"
                        tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--bg-surface)",
                          borderColor: "var(--border-subtle)",
                          borderRadius: "10px",
                          color: "var(--text-primary)",
                          fontSize: "12px",
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Bar
                        dataKey={result.profileA.fullName}
                        fill="#3B82F6"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey={result.profileB.fullName}
                        fill="#8B5CF6"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </section>

          {/* Experience, Education & Projects Comparison */}
          <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[result.profileA, result.profileB].map((side) => (
              <div
                key={side.label}
                className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-xs"
              >
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {side.fullName} — Experience & Projects
                </h3>
                <p className="text-[var(--text-secondary)]">
                  Roles Recorded: {side.experience.rolesCount} · Duration:{" "}
                  {side.experience.totalDurationLabel ?? "Not available"}
                </p>
                <p className="text-[var(--text-secondary)]">
                  Education Entries: {side.education.length} · Certifications:{" "}
                  {side.certificationsCount}
                </p>
                <p className="text-[var(--text-secondary)]">
                  Projects Analyzed: {side.projects.count}
                </p>
              </div>
            ))}
          </section>

          {/* AI Comparison Insights */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
              <ListChecks className="h-4 w-4 text-[var(--accent-text)]" />
              <span>AI Comparison Insights</span>
            </h2>

            {!result.aiComparison.available ? (
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                {result.aiComparison.reason}
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-6 text-xs md:grid-cols-3">
                <div>
                  <h3 className="font-semibold text-emerald-800 dark:text-emerald-300 uppercase">
                    Key Similarities
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
                    {result.aiComparison.keySimilarities.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--accent-text)] uppercase">
                    Important Differences
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
                    {result.aiComparison.importantDifferences.map((d, i) => (
                      <li key={i}>• {d}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--accent-text)] uppercase">
                    Complementary Strengths
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
                    {result.aiComparison.complementaryStrengths.map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>

          {/* Sources & Limitations */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-xs">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--accent-text)]" />
              <span>Sources & Data Limitations</span>
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <p className="font-semibold text-[var(--text-primary)]">
                  {result.profileA.fullName}
                </p>
                <p className="mt-1 text-[var(--text-secondary)]">
                  Sources:{" "}
                  {result.sourcesAndLimitations.sourcesA.join(", ") || "None"}
                </p>
                {result.sourcesAndLimitations.missingA.length > 0 ? (
                  <p className="mt-1 text-[var(--text-muted)]">
                    Missing: {result.sourcesAndLimitations.missingA.join(" ")}
                  </p>
                ) : null}
              </div>
              <div>
                <p className="font-semibold text-[var(--text-primary)]">
                  {result.profileB.fullName}
                </p>
                <p className="mt-1 text-[var(--text-secondary)]">
                  Sources:{" "}
                  {result.sourcesAndLimitations.sourcesB.join(", ") || "None"}
                </p>
                {result.sourcesAndLimitations.missingB.length > 0 ? (
                  <p className="mt-1 text-[var(--text-muted)]">
                    Missing: {result.sourcesAndLimitations.missingB.join(" ")}
                  </p>
                ) : null}
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
