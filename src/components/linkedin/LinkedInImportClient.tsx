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
    fetchLinkedInOAuthStatus().then(setOAuthStatus);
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
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Profile Search</span>
      </Link>

      {/* Import Header */}
      <header className="mt-6 rounded-2xl border border-white/[0.08] bg-[#111827]/75 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#3B82F6]/30 bg-[#3B82F6]/10">
              <LinkedInIcon className="h-6 w-6 text-[#3B82F6]" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#F8FAFC]">
                Analyze a LinkedIn Profile
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">
                LinkedIn restricts automated access to profile URLs. Import
                authorized or user-provided profile information via LinkedIn PDF
                export, manual entry, or approved LinkedIn OAuth.
              </p>
            </div>
          </div>
        </div>

        {initialProfileUrl ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#3B82F6]/25 bg-[#080B12]/70 px-4 py-3 text-xs">
            <span className="text-slate-300">
              Detected profile:{" "}
              <span className="font-mono text-white">
                {initialUsername ? `@${initialUsername}` : initialProfileUrl}
              </span>
            </span>
            <span className="font-mono text-slate-400">{initialProfileUrl}</span>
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
                  ? "border-[#3B82F6]/50 bg-[#3B82F6]/10 text-[#F8FAFC]"
                  : "border-white/[0.08] bg-[#111827]/60 text-slate-400 hover:border-white/[0.16] hover:text-slate-200",
              )}
            >
              <FileUp className="h-5 w-5 shrink-0 text-[#3B82F6]" />
              <div>
                <p className="text-sm font-semibold">Upload LinkedIn PDF</p>
                <p className="text-xs text-slate-400">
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
                  ? "border-[#3B82F6]/50 bg-[#3B82F6]/10 text-[#F8FAFC]"
                  : "border-white/[0.08] bg-[#111827]/60 text-slate-400 hover:border-white/[0.16] hover:text-slate-200",
              )}
            >
              <Keyboard className="h-5 w-5 shrink-0 text-[#8B5CF6]" />
              <div>
                <p className="text-sm font-semibold">Manual Profile Import</p>
                <p className="text-xs text-slate-400">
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
                  ? "border-[#3B82F6]/50 bg-[#3B82F6]/10 text-[#F8FAFC]"
                  : "border-white/[0.08] bg-[#111827]/60 text-slate-400 hover:border-white/[0.16] hover:text-slate-200",
              )}
            >
              <Lock className="h-5 w-5 shrink-0 text-slate-400" />
              <div>
                <p className="text-sm font-semibold">LinkedIn OAuth</p>
                <p className="text-xs text-slate-400">
                  {oauthStatus?.configured
                    ? "Official API connected"
                    : "Requires approved LinkedIn App"}
                </p>
              </div>
            </button>
          </div>

          {/* Active Import Panel */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#111827]/70 p-6 sm:p-8">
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
                <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#080B12]/70 p-5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#3B82F6]" />
                  <div className="space-y-2 text-sm text-slate-300">
                    <p className="font-semibold text-[#F8FAFC]">
                      Official LinkedIn OAuth Status
                    </p>
                    <p className="text-xs leading-relaxed text-slate-400">
                      {oauthStatus?.message ??
                        "Checking LinkedIn OAuth configuration..."}
                    </p>
                    {oauthStatus?.configured ? (
                      <a
                        href={`${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"}/api/linkedin/oauth/authorize`}
                        className="mt-2 inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563EB]"
                      >
                        <LinkedInIcon className="h-3.5 w-3.5" />
                        <span>Connect with LinkedIn</span>
                      </a>
                    ) : null}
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
