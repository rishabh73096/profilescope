"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Link2,
  Loader2,
  ShieldAlert,
  X,
} from "lucide-react";
import { PlatformIndicator } from "@/components/profile/PlatformIndicator";
import { LinkedInIcon } from "@/components/profile/PlatformIcons";
import {
  fetchGitHubProfileAnalysis,
  GitHubApiClientError,
  saveGitHubPreviewToSession,
} from "@/lib/github-api";
import { detectProfileUrl } from "@/lib/profile-detector";
import { cn } from "@/lib/utils";
import type { ProfileDetectionResult } from "@/types/profile";

const SAMPLE_URLS = [
  { label: "github.com/vercel", value: "https://github.com/vercel" },
  {
    label: "linkedin.com/in/satyanadella",
    value: "https://linkedin.com/in/satyanadella",
  },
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
      setLinkedInPlaceholder(detection);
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
          setApiError(
            "An unexpected error occurred while fetching the GitHub profile.",
          );
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        noValidate
        className={cn(
          "rounded-xl border bg-[var(--bg-surface)] p-2 transition-colors",
          showValidationError || showEmptySubmitError || apiError
            ? "border-amber-500/60"
            : detection.status === "valid"
              ? "border-[var(--accent-text)]"
              : "border-[var(--border-subtle)] focus-within:border-[var(--accent-text)]",
        )}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex min-w-0 flex-1 items-center">
            <Link2
              className="pointer-events-none ml-3 h-4 w-4 shrink-0 text-[var(--text-muted)]"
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
              className="h-11 w-full min-w-0 bg-transparent px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none sm:text-base"
            />

            {url.length > 0 ? (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear profile URL"
                className="mr-1.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2 sm:border-t-0 sm:pt-0">
            <PlatformIndicator detection={detection} className="shrink-0" />

            <button
              type="submit"
              disabled={
                isLoading ||
                (url.trim().length > 0 && detection.status !== "valid")
              }
              className={cn(
                "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-opacity",
                detection.status === "valid" && !isLoading
                  ? "bg-[var(--accent-mint)] text-[var(--accent-ink)] hover:opacity-90 cursor-pointer"
                  : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] disabled:cursor-not-allowed disabled:opacity-50",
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

      <div
        id="profile-url-feedback"
        aria-live="polite"
        className="mt-2.5 min-h-[22px] px-1"
      >
        {apiError ? (
          <p
            role="alert"
            className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400 sm:text-sm"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{apiError}</span>
          </p>
        ) : showEmptySubmitError ? (
          <p className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-300 sm:text-sm">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              Paste a LinkedIn (linkedin.com/in/username) or GitHub
              (github.com/username) profile URL to continue.
            </span>
          </p>
        ) : showValidationError && detection.errorMessage ? (
          <p className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-300 sm:text-sm">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{detection.errorMessage}</span>
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-[var(--text-muted)]">
            <span>Examples:</span>
            {SAMPLE_URLS.map((sample) => (
              <button
                key={sample.value}
                type="button"
                onClick={() => handleSelectSample(sample.value)}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {linkedInPlaceholder ? (
        <div
          role="status"
          className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-left"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                <LinkedInIcon className="h-5 w-5 text-[#0A66C2]" />
              </div>
              <div>
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  LinkedIn Profile Detected
                </span>
                <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-mint)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90"
            >
              <span>Continue to LinkedIn Import</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
            <span>
              A public LinkedIn URL alone does not grant automated access to
              complete profile data. Continue to import via LinkedIn PDF export,
              manual entry, or official LinkedIn OAuth.
            </span>
          </p>
        </div>
      ) : null}
    </div>
  );
}
