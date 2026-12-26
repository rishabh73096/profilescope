"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileUp,
  Keyboard,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { LinkedInIcon } from "@/components/profile/PlatformIcons";
import { LinkedInManualForm } from "@/components/linkedin/LinkedInManualForm";
import { LinkedInPdfUpload } from "@/components/linkedin/LinkedInPdfUpload";
import { LinkedInProfileEditor } from "@/components/linkedin/LinkedInProfileEditor";
import { LinkedInProfileView } from "@/components/linkedin/LinkedInProfileView";
import { fetchLinkedInOAuthStatus } from "@/lib/linkedin/api";
import { cn } from "@/lib/utils";
import type { NormalizedLinkedInProfile } from "@/types/linkedin";

interface LinkedInImportClientProps {
  initialProfileUrl?: string | null;
  initialUsername?: string | null;
}

type ImportMethod = "pdf" | "manual" | "oauth";
type WorkflowStage = "import" | "edit" | "confirmed";

export function LinkedInImportClient({
  initialProfileUrl,
  initialUsername,
}: LinkedInImportClientProps) {
  const [method, setMethod] = useState<ImportMethod>("pdf");
  const [stage, setStage] = useState<WorkflowStage>("import");
  const [importedProfile, setImportedProfile] =
    useState<NormalizedLinkedInProfile | null>(null);
  const [oauthStatus, setOAuthStatus] = useState<{
    configured: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchLinkedInOAuthStatus()
      .then((status) => {
        if (!cancelled) setOAuthStatus(status);
      })
      .catch(() => {
        if (!cancelled) {
          setOAuthStatus({
            configured: false,
            message:
              "LinkedIn OAuth is not available right now. Use Upload LinkedIn PDF or Manual Profile Import instead.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleImported = (profile: NormalizedLinkedInProfile) => {
    setImportedProfile(profile);
    setStage("edit");
  };

  const handleConfirmed = (updated: NormalizedLinkedInProfile) => {
    setImportedProfile(updated);
    setStage("confirmed");
  };

  const handleReset = () => {
    setImportedProfile(null);
    setStage("import");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Profile Search</span>
      </Link>

      {/* Import Header */}
      <header className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-text)] bg-[var(--accent-mint)]">
              <LinkedInIcon className="h-6 w-6 text-[var(--accent-text)]" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                Analyze a LinkedIn Profile
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                LinkedIn restricts automated access to profile URLs. Import
                authorized or user-provided profile information via LinkedIn PDF
                export, manual entry, or approved LinkedIn OAuth.
              </p>
            </div>
          </div>
        </div>

        {initialProfileUrl ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-text)]/40 bg-[var(--bg-canvas)] px-4 py-3 text-xs">
            <span className="text-[var(--text-secondary)]">
              Detected profile:{" "}
              <span className="font-mono font-semibold text-[var(--text-primary)]">
                {initialUsername ? `@${initialUsername}` : initialProfileUrl}
              </span>
            </span>
            <a
              href={initialProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono font-medium text-[var(--accent-text)] hover:underline"
            >
              {initialProfileUrl} ↗
            </a>
          </div>
        ) : null}
      </header>

      {/* Stage 1: Import */}
      {stage === "import" ? (
        <div className="mt-8 space-y-6">
          {/* Import Method Tabs */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setMethod("pdf")}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-4 text-left transition-colors cursor-pointer",
                method === "pdf"
                  ? "border-[var(--accent-text)] bg-[var(--accent-mint)] text-[var(--accent-ink)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
              )}
            >
              <FileUp
                className={cn(
                  "h-5 w-5 shrink-0",
                  method === "pdf"
                    ? "text-[var(--accent-ink)]"
                    : "text-[var(--accent-text)]",
                )}
              />
              <div>
                <p className="text-sm font-semibold">Upload LinkedIn PDF</p>
                <p
                  className={cn(
                    "text-xs",
                    method === "pdf"
                      ? "text-[var(--accent-ink)]/80"
                      : "text-[var(--text-secondary)]",
                  )}
                >
                  Recommended · Save to PDF export
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMethod("manual")}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-4 text-left transition-colors cursor-pointer",
                method === "manual"
                  ? "border-[var(--accent-text)] bg-[var(--accent-mint)] text-[var(--accent-ink)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
              )}
            >
              <Keyboard
                className={cn(
                  "h-5 w-5 shrink-0",
                  method === "manual"
                    ? "text-[var(--accent-ink)]"
                    : "text-[var(--accent-text)]",
                )}
              />
              <div>
                <p className="text-sm font-semibold">Manual Profile Import</p>
                <p
                  className={cn(
                    "text-xs",
                    method === "manual"
                      ? "text-[var(--accent-ink)]/80"
                      : "text-[var(--text-secondary)]",
                  )}
                >
                  Enter or paste details directly
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMethod("oauth")}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-4 text-left transition-colors cursor-pointer",
                method === "oauth"
                  ? "border-[var(--accent-text)] bg-[var(--accent-mint)] text-[var(--accent-ink)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
              )}
            >
              <Lock
                className={cn(
                  "h-5 w-5 shrink-0",
                  method === "oauth"
                    ? "text-[var(--accent-ink)]"
                    : "text-[var(--text-secondary)]",
                )}
              />
              <div>
                <p className="text-sm font-semibold">LinkedIn OAuth</p>
                <p
                  className={cn(
                    "text-xs",
                    method === "oauth"
                      ? "text-[var(--accent-ink)]/80"
                      : "text-[var(--text-secondary)]",
                  )}
                >
                  {oauthStatus?.configured
                    ? "Official API connected"
                    : "Requires approved LinkedIn App"}
                </p>
              </div>
            </button>
          </div>

          {/* Active Import Panel */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
            {method === "pdf" ? (
              <LinkedInPdfUpload
                profileUrlHint={initialProfileUrl}
                onImported={handleImported}
              />
            ) : method === "manual" ? (
              <LinkedInManualForm
                profileUrlHint={initialProfileUrl}
                onImported={handleImported}
              />
            ) : (
              <div className="space-y-4">
                <div className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-text)]" />
                  <div className="space-y-3 text-sm text-[var(--text-secondary)]">
                    <p className="font-semibold text-[var(--text-primary)]">
                      {oauthStatus?.configured
                        ? "Official LinkedIn OAuth Ready"
                        : "Use LinkedIn PDF Export or Manual Import"}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {oauthStatus?.configured
                        ? oauthStatus.message
                        : "Direct LinkedIn OAuth sign-in is not enabled on this server because LinkedIn restricts API access to approved partner apps. You can still analyze any LinkedIn profile in seconds using LinkedIn's built-in 'Save to PDF' export or manual entry."}
                    </p>
                    {oauthStatus?.configured ? (
                      <a
                        href={`${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"}/api/linkedin/oauth/authorize`}
                        className="mt-2 inline-flex items-center gap-2 rounded-lg bg-[var(--accent-mint)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90"
                      >
                        <LinkedInIcon className="h-3.5 w-3.5" />
                        <span>Connect with LinkedIn</span>
                      </a>
                    ) : (
                      <div className="flex flex-wrap gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setMethod("pdf")}
                          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--accent-mint)] px-4 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 cursor-pointer"
                        >
                          <FileUp className="h-3.5 w-3.5" />
                          <span>Upload LinkedIn PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setMethod("manual")}
                          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                        >
                          <Keyboard className="h-3.5 w-3.5" />
                          <span>Enter Details Manually</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : stage === "edit" && importedProfile ? (
        <div className="mt-8">
          <LinkedInProfileEditor
            initialProfile={importedProfile}
            onConfirm={handleConfirmed}
            onCancel={handleReset}
          />
        </div>
      ) : importedProfile ? (
        <div className="mt-8">
          <LinkedInProfileView
            profile={importedProfile}
            onEdit={() => setStage("edit")}
            onReset={handleReset}
          />
        </div>
      ) : null}
    </div>
  );
}
