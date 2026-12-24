"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Download,
  ExternalLink,
  FileText,
  GitCompare,
  Loader2,
  Plus,
  Settings,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { StatCard } from "@/components/dashboard/StatCard";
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

export default function UserDashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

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
    const detail = await getSavedReportById(savedId);
    saveUnifiedReportToSession(detail.reportPayload.profileId, detail.reportPayload);
    router.push(
      `/dashboard/report/${encodeURIComponent(detail.reportPayload.profileId)}`,
    );
  };

  if (authLoading || (!user && !isLoadingData)) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
        <Navbar />
        <main className="flex flex-1 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[var(--accent-text)]" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Welcome back, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Manage your saved profiles, reports, PDF exports, and comparisons.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-mint)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Analyze Profile</span>
            </Link>
            <Link
              href="/dashboard/compare"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-subtle)]"
            >
              <GitCompare className="h-3.5 w-3.5" />
              <span>New Comparison</span>
            </Link>
            <Link
              href="/dashboard/settings"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-subtle)]"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Settings</span>
            </Link>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Saved Profiles"
            value={profiles.length}
            icon={<UserCheck className="h-4 w-4 text-[var(--accent-text)]" />}
          />
          <StatCard
            label="Saved Reports"
            value={reports.length}
            icon={<FileText className="h-4 w-4 text-[var(--accent-text)]" />}
          />
          <StatCard
            label="Saved Comparisons"
            value={comparisons.length}
            icon={<GitCompare className="h-4 w-4 text-[var(--accent-text)]" />}
          />
        </div>

        {isLoadingData ? (
          <div className="py-12 text-center text-sm text-[var(--text-secondary)]">
            Loading your saved records...
          </div>
        ) : (
          <div className="space-y-10">
            {/* Saved Profiles */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Saved Profiles
              </h2>
              {profiles.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
                  No saved profiles yet. Analyze a GitHub or LinkedIn profile
                  and click &ldquo;Save Profile&rdquo;.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {profiles.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-start justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                    >
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                          {p.displayName}
                        </h3>
                        <p className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                          Platforms: {p.availablePlatforms.join(", ")} · Last
                          analyzed{" "}
                          {new Date(p.lastAnalyzedAt).toLocaleDateString()}
                        </p>
                        {p.latestReportId ? (
                          <button
                            type="button"
                            onClick={() =>
                              void handleOpenSavedReport(p.latestReportId!)
                            }
                            className="mt-3 inline-flex items-center gap-1 text-xs text-[var(--accent-text)] hover:underline cursor-pointer"
                          >
                            <span>Open Report</span>
                            <ExternalLink className="h-3 w-3" />
                          </button>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteSavedProfile(p.id);
                          await loadDashboardData();
                        }}
                        aria-label={`Delete ${p.displayName}`}
                        className="p-1.5 text-[var(--text-muted)] hover:text-red-600 dark:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Saved Reports */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Recent Saved Reports
              </h2>
              {reports.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
                  No saved reports yet.
                </div>
              ) : (
                <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  {reports.map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          {r.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                          {r.profileName} · {r.reportType.replace("_", " ")} ·{" "}
                          {new Date(r.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleOpenSavedReport(r.id)}
                          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--text-primary)] hover:border-[var(--border-subtle)] cursor-pointer"
                        >
                          View Report
                        </button>
                        <button
                          type="button"
                          onClick={() => void downloadSavedReportPdfById(r.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-mint)] border border-[var(--accent-text)] px-3 py-1.5 text-xs text-[var(--accent-text)] hover:bg-[var(--accent-mint)] cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteSavedReport(r.id);
                            await loadDashboardData();
                          }}
                          aria-label={`Delete report ${r.title}`}
                          className="p-1.5 text-[var(--text-muted)] hover:text-red-600 dark:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* PDF Report History & Comparison History */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  PDF Report History
                </h2>
                {pdfs.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    No PDF exports recorded yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--border-subtle)] text-xs">
                    {pdfs.map((pdf) => (
                      <li
                        key={pdf.id}
                        className="flex items-center justify-between gap-2 py-2.5"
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
                              void downloadSavedReportPdfById(pdf.savedReportId)
                            }
                            aria-label={`Download ${pdf.filename}`}
                            className="p-1.5 text-[var(--accent-text)] hover:text-[var(--text-primary)] cursor-pointer"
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
                            className="p-1.5 text-[var(--text-muted)] hover:text-red-600 dark:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Comparison History
                </h2>
                {comparisons.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    No saved comparisons yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--border-subtle)] text-xs">
                    {comparisons.map((comp) => (
                      <li
                        key={comp.id}
                        className="flex items-center justify-between gap-2 py-2.5"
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
                          className="p-1.5 text-[var(--text-muted)] hover:text-red-600 dark:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* Recent Activity */}
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
                <Activity className="h-4 w-4 text-[var(--accent-text)]" />
                <span>Recent Activity</span>
              </h2>
              {activity.length === 0 ? (
                <p className="mt-3 text-xs text-[var(--text-secondary)]">
                  No recent activity recorded yet.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[var(--border-subtle)] text-xs">
                  {activity.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 py-2.5"
                    >
                      <span className="text-[var(--text-secondary)]">{item.description}</span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
