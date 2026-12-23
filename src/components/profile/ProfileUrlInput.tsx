"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Link2, Loader2, ShieldAlert, X, AlertCircle } from "lucide-react";
import { detectProfileUrl } from "@/lib/profile-detector";
import {
  fetchGitHubProfileAnalysis,
  GitHubApiClientError,
  saveGitHubPreviewToSession,
} from "@/lib/github-api";
import { PlatformIndicator } from "@/components/profile/PlatformIndicator";
import { LinkedInIcon } from "@/components/profile/PlatformIcons";
import { cn } from "@/lib/utils";
import type { ProfileDetectionResult } from "@/types/profile";

const SAMPLE_URLS = [
  { label: "GitHub example", value: "https://github.com/vercel" },
  { label: "LinkedIn example", value: "https://linkedin.com/in/satyanadella" },
];

export function ProfileUrlInput() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [linkedInPlaceholder, setLinkedInPlaceholder] =
    useState<ProfileDetectionResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const detection = detectProfileUrl(url);
  const showValidationError =
    (url.trim().length > 0 || submitAttempted) &&
    detection.status !== "valid" &&
    detection.status !== "empty";
  const showEmptySubmitError = submitAttempted && detection.status === "empty";

  const handleClear = () => {
    setUrl("");
    setSubmitAttempted(false);
    setApiError(null);
    setLinkedInPlaceholder(null);
    inputRef.current?.focus();
  };

  const handleSelectSample = (sampleUrl: string) => {
    setUrl(sampleUrl);
    setSubmitAttempted(false);
    setApiError(null);
    setLinkedInPlaceholder(null);
    inputRef.current?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitAttempted(true);
    setApiError(null);
    setLinkedInPlaceholder(null);

    if (detection.status !== "valid" || !detection.username) {
      return;
    }

    if (detection.platform === "linkedin") {
      setIsLoading(true);
      window.setTimeout(() => {
        setIsLoading(false);
        setLinkedInPlaceholder(detection);
      }, 450);
      return;
    }

    if (detection.platform === "github") {
      setIsLoading(true);
      try {
        const analysis = await fetchGitHubProfileAnalysis(detection.username, {
          perPage: 100,
          includeForks: true,
        });
        saveGitHubPreviewToSession(analysis);
        router.push(
          `/dashboard/github/${encodeURIComponent(analysis.profile.username)}`,
        );
      } catch (error) {
        if (error instanceof GitHubApiClientError) {
          setApiError(error.message);
        } else {
          setApiError("An unexpected error occurred while fetching the GitHub profile.");
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <form
        onSubmit={handleSubmit}
        noValidate
        className={cn(
          "relative rounded-2xl border bg-[#111827]/90 p-2 shadow-2xl shadow-black/50 transition-colors",
          showValidationError || showEmptySubmitError || apiError
            ? "border-amber-500/45"
            : detection.status === "valid"
              ? "border-[#3B82F6]/50"
              : "border-white/[0.1] focus-within:border-[#3B82F6]/60",
        )}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex min-w-0 flex-1 items-center">
            <Link2
              className="pointer-events-none ml-3 h-4 w-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="profile-url-input" className="sr-only">
              LinkedIn or GitHub profile URL
            </label>
            <input
              ref={inputRef}
              id="profile-url-input"
              name="profileUrl"
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (apiError) setApiError(null);
                if (linkedInPlaceholder) setLinkedInPlaceholder(null);
                if (submitAttempted) setSubmitAttempted(false);
              }}
              placeholder="Paste a LinkedIn or GitHub profile URL..."
              aria-invalid={Boolean(
                showValidationError || showEmptySubmitError || apiError,
              )}
              aria-describedby="profile-url-feedback"
              className="h-12 w-full min-w-0 bg-transparent px-3 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:outline-none sm:text-base"
            />

            {url.length > 0 ? (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear profile URL"
                className="mr-1.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2 sm:border-t-0 sm:pt-0">
            <PlatformIndicator detection={detection} className="shrink-0" />

            <button
              type="submit"
              disabled={
                isLoading ||
                (url.trim().length > 0 && detection.status !== "valid")
              }
              className={cn(
                "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]",
                detection.status === "valid" && !isLoading
                  ? "bg-[#3B82F6] text-white shadow-lg shadow-[#3B82F6]/20 hover:bg-[#2563EB] cursor-pointer"
                  : "bg-white/[0.07] text-slate-300 hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-50",
              )}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <span>Analyze Profile</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Inline validation, API error, or helper bar */}
      <div
        id="profile-url-feedback"
        aria-live="polite"
        className="mt-3 min-h-[24px] px-1"
      >
        {apiError ? (
          <p
            role="alert"
            className="flex items-center justify-center gap-2 text-xs text-red-300 sm:text-sm"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
            <span>{apiError}</span>
          </p>
        ) : showEmptySubmitError ? (
          <p className="flex items-center justify-center gap-2 text-xs text-amber-300 sm:text-sm">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Paste a LinkedIn (linkedin.com/in/username) or GitHub
              (github.com/username) profile URL to continue.
            </span>
          </p>
        ) : showValidationError && detection.errorMessage ? (
          <p className="flex items-center justify-center gap-2 text-xs text-amber-300 sm:text-sm">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
            <span>{detection.errorMessage}</span>
          </p>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
            <span>Try an example:</span>
            {SAMPLE_URLS.map((sample) => (
              <button
                key={sample.value}
                type="button"
                onClick={() => handleSelectSample(sample.value)}
                className="rounded-md border border-white/[0.07] bg-white/[0.02] px-2.5 py-0.5 font-mono text-[11px] text-slate-300 transition-colors hover:border-white/[0.16] hover:bg-white/[0.05] hover:text-white"
              >
                {sample.value.replace("https://", "")}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* LinkedIn Import Options Notice */}
      {linkedInPlaceholder ? (
        <div
          role="status"
          className="mt-4 rounded-xl border border-[#3B82F6]/30 bg-[#111827]/95 p-5 text-left shadow-xl"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.1] bg-[#080B12]">
                <LinkedInIcon className="h-5 w-5 text-[#3B82F6]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[#F8FAFC]">
                    LinkedIn Profile Detected
                  </span>
                  <span className="rounded-full border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-2 py-0.5 font-mono text-[11px] text-blue-300">
                    Authorized Import
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-xs text-slate-400">
                  {linkedInPlaceholder.normalizedUrl}
                </p>
              </div>
            </div>

            <Link
              href={`/dashboard/linkedin/import?url=${encodeURIComponent(
                linkedInPlaceholder.normalizedUrl ?? "",
              )}&username=${encodeURIComponent(
                linkedInPlaceholder.username ?? "",
              )}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B82F6] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2563EB]"
            >
              <span>Continue to LinkedIn Import</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5CF6]" />
            <span>
              A public LinkedIn URL alone does not grant automated access to
              complete profile data. Continue to import via{" "}
              <strong className="text-white">LinkedIn PDF export</strong>,{" "}
              <strong className="text-white">Manual entry</strong>, or{" "}
              <strong className="text-white">Official LinkedIn OAuth</strong>.
            </span>
          </p>
        </div>
      ) : null}
    </div>
  );
}
