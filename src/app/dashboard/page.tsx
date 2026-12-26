"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Download,
  ExternalLink,
  FileText,
  Gauge,
  GitCompare,
  Loader2,
  Plus,
  Settings,
  Trash2,
  Wrench,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import {
  AuthApiError,
  deletePdfHistoryItem,
  deleteSavedComparison,
  deleteSavedProfile,
  deleteSavedReport,
  downloadSavedReportPdfById,
  getSavedReportById,
  listPdfHistory,
  listSavedComparisons,
  listSavedProfiles,
  listSavedReports,
  listUserActivity,
  type PdfExportItem,
  type SavedComparisonSummary,
  type SavedProfileItem,
  type SavedReportSummary,
  type UserActivityItem,
} from "@/lib/auth/api";
import { saveUnifiedReportToSession } from "@/lib/report/api";
import { cn } from "@/lib/utils";

type DashboardTab = "overview" | "profiles" | "reports" | "history";

export default function UserDashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [profiles, setProfiles] = useState<SavedProfileItem[]>([]);
  const [reports, setReports] = useState<SavedReportSummary[]>([]);
  const [comparisons, setComparisons] = useState<SavedComparisonSummary[]>([]);
  const [pdfs, setPdfs] = useState<PdfExportItem[]>([]);
  const [activity, setActivity] = useState<UserActivityItem[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const loadDashboardData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const [pRes, rRes, cRes, pdfRes, actRes] = await Promise.all([
        listSavedProfiles(),
        listSavedReports(),
        listSavedComparisons(),
        listPdfHistory(),
        listUserActivity(),
      ]);
      setProfiles(pRes.items);
      setReports(rRes.items);
      setComparisons(cRes.items);
      setPdfs(pdfRes.items);
      setActivity(actRes.items);
    } catch (err) {
      if (err instanceof AuthApiError && err.statusCode === 401) {
        router.replace("/login?next=/dashboard");
      }
    } finally {
      setIsLoadingData(false);
    }
  }, [router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?next=/dashboard");
      return;
    }

    let cancelled = false;
    Promise.all([
      listSavedProfiles(),
      listSavedReports(),
      listSavedComparisons(),
      listPdfHistory(),
      listUserActivity(),
    ])
      .then(([pRes, rRes, cRes, pdfRes, actRes]) => {
        if (cancelled) return;
        setProfiles(pRes.items);
        setReports(rRes.items);
        setComparisons(cRes.items);
        setPdfs(pdfRes.items);
        setActivity(actRes.items);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof AuthApiError && err.statusCode === 401) {
          router.replace("/login?next=/dashboard");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingData(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user, router]);

  const handleOpenSavedReport = async (savedId: string) => {
    const saved = await getSavedReportById(savedId);
    saveUnifiedReportToSession(saved.reportPayload.profileId, saved.reportPayload);
    router.push(
      `/dashboard/report/${encodeURIComponent(saved.reportPayload.profileId)}`,
    );
  };

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
        <Navbar />
        <main className="mx-auto flex max-w-7xl flex-1 items-center justify-center px-4 py-20">
          <div className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-text)]" />
            <span>Loading workspace...</span>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const tabs: { id: DashboardTab; label: string; count?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "profiles", label: "Profiles", count: profiles.length },
    { id: "reports", label: "Reports", count: reports.length },
    {
      id: "history",
      label: "Comparisons & PDFs",
      count: comparisons.length + pdfs.length,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Workspace Header */}
        <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
              Workspace · {user.email}
            </p>
            <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {user.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-mint)] px-3.5 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Analyze Profile</span>
            </Link>
            <Link
              href="/dashboard/resume"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
            >
              <Wrench className="h-3.5 w-3.5 text-[var(--accent-text)]" />
              <span>Resume Fixer</span>
            </Link>
            <Link
              href="/dashboard/ats"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
            >
              <Gauge className="h-3.5 w-3.5 text-[var(--accent-text)]" />
              <span>ATS Score</span>
            </Link>
            <Link
              href="/dashboard/compare"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
            >
              <GitCompare className="h-3.5 w-3.5" />
              <span>Compare</span>
            </Link>
            <Link
              href="/dashboard/settings"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Settings</span>
            </Link>
          </div>
        </div>

        {/* Flat Metrics Strip */}
        <div className="grid grid-cols-2 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-4">
            <p className="text-xs text-[var(--text-muted)]">Saved Profiles</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {profiles.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-[var(--text-muted)]">Saved Reports</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {reports.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-[var(--text-muted)]">Comparisons</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {comparisons.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-[var(--text-muted)]">PDF Exports</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {pdfs.length}
            </p>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-1 border-b border-[var(--border-subtle)]">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                activeTab === tab.id
                  ? "border-[var(--accent-text)] text-[var(--text-primary)]"
                  : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
              )}
            >
              <span>{tab.label}</span>
              {typeof tab.count === "number" ? (
                <span className="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                  {tab.count}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {isLoadingData ? (
          <div className="flex items-center gap-2 py-12 text-sm text-[var(--text-secondary)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-text)]" />
            <span>Loading your saved records...</span>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Saved Profiles Table */}
            {(activeTab === "overview" || activeTab === "profiles") && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    Saved Profiles
                  </h2>
                  <Link
                    href="/"
                    className="text-xs font-medium text-[var(--accent-text)] hover:underline"
                  >
                    + Add Profile
                  </Link>
                </div>

                {profiles.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[var(--border-subtle)] px-5 py-6 text-sm text-[var(--text-secondary)]">
                    No saved profiles yet. Analyze a GitHub or LinkedIn profile
                    and click &ldquo;Save Profile&rdquo;.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs uppercase text-[var(--text-muted)]">
                        <tr>
                          <th className="px-4 py-3 font-medium">Profile</th>
                          <th className="px-4 py-3 font-medium">Sources</th>
                          <th className="px-4 py-3 font-medium">Last Analyzed</th>
                          <th className="px-4 py-3 text-right font-medium">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {profiles.map((p) => (
                          <tr key={p.id} className="hover:bg-[var(--bg-canvas)]/50">
                            <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                              {p.displayName}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-[var(--text-secondary)]">
                              {p.availablePlatforms.join(", ")}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-[var(--text-muted)]">
                              {new Date(p.lastAnalyzedAt).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-2">
                                {p.latestReportId ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleOpenSavedReport(
                                        p.latestReportId!,
                                      )
                                    }
                                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                                  >
                                    <span>Report</span>
                                    <ExternalLink className="h-3 w-3" />
                                  </button>
                                ) : null}
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await deleteSavedProfile(p.id);
                                    await loadDashboardData();
                                  }}
                                  aria-label={`Delete ${p.displayName}`}
                                  className="rounded-md p-1.5 text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* Saved Reports Table */}
            {(activeTab === "overview" || activeTab === "reports") && (
              <section className="space-y-3">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Saved Reports
                </h2>
                {reports.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[var(--border-subtle)] px-5 py-6 text-sm text-[var(--text-secondary)]">
                    No saved reports yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs uppercase text-[var(--text-muted)]">
                        <tr>
                          <th className="px-4 py-3 font-medium">Report Title</th>
                          <th className="px-4 py-3 font-medium">Profile</th>
                          <th className="px-4 py-3 font-medium">Type</th>
                          <th className="px-4 py-3 font-medium">Created</th>
                          <th className="px-4 py-3 text-right font-medium">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {reports.map((r) => (
                          <tr key={r.id} className="hover:bg-[var(--bg-canvas)]/50">
                            <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                              <span className="inline-flex items-center gap-2">
                                <FileText className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                                {r.title}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                              {r.profileName}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-[var(--text-secondary)]">
                              {r.reportType.replace("_", " ")}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-[var(--text-muted)]">
                              {new Date(r.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleOpenSavedReport(r.id)
                                  }
                                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                                >
                                  View
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void downloadSavedReportPdfById(r.id)
                                  }
                                  className="inline-flex items-center gap-1 rounded-md bg-[var(--accent-mint)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 cursor-pointer"
                                >
                                  <Download className="h-3 w-3" />
                                  <span>PDF</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await deleteSavedReport(r.id);
                                    await loadDashboardData();
                                  }}
                                  aria-label={`Delete report ${r.title}`}
                                  className="rounded-md p-1.5 text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* Comparisons & PDFs */}
            {(activeTab === "overview" || activeTab === "history") && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <section className="space-y-3">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    PDF Exports
                  </h2>
                  {pdfs.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[var(--border-subtle)] px-4 py-5 text-xs text-[var(--text-secondary)]">
                      No PDF exports recorded yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs">
                      {pdfs.map((pdf) => (
                        <div
                          key={pdf.id}
                          className="flex items-center justify-between gap-2 px-4 py-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-mono text-[var(--text-primary)]">
                              {pdf.filename}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)]">
                              {pdf.profileName} ·{" "}
                              {new Date(pdf.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                void downloadSavedReportPdfById(
                                  pdf.savedReportId,
                                )
                              }
                              aria-label={`Download ${pdf.filename}`}
                              className="rounded-md p-1.5 text-[var(--accent-text)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deletePdfHistoryItem(pdf.id);
                                await loadDashboardData();
                              }}
                              aria-label="Delete PDF record"
                              className="rounded-md p-1.5 text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="space-y-3">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    Comparison History
                  </h2>
                  {comparisons.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[var(--border-subtle)] px-4 py-5 text-xs text-[var(--text-secondary)]">
                      No saved comparisons yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs">
                      {comparisons.map((comp) => (
                        <div
                          key={comp.id}
                          className="flex items-center justify-between gap-2 px-4 py-3"
                        >
                          <div>
                            <p className="font-medium text-[var(--text-primary)]">
                              {comp.profileALabel} vs {comp.profileBLabel}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)]">
                              {new Date(comp.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteSavedComparison(comp.id);
                              await loadDashboardData();
                            }}
                            aria-label="Delete comparison"
                            className="rounded-md p-1.5 text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* Activity Log */}
            {activeTab === "overview" && activity.length > 0 ? (
              <section className="space-y-3">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Recent Activity
                </h2>
                <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs">
                  {activity.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                    >
                      <span className="text-[var(--text-secondary)]">
                        {item.description}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
