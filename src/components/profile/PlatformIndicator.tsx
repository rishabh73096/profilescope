import { AlertCircle, CheckCircle2 } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/profile/PlatformIcons";
import { cn } from "@/lib/utils";
import type { ProfileDetectionResult } from "@/types/profile";

interface PlatformIndicatorProps {
  detection: ProfileDetectionResult;
  className?: string;
}

export function PlatformIndicator({
  detection,
  className,
}: PlatformIndicatorProps) {
  if (detection.status === "empty") {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]",
          className,
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-muted)]" />
        <span>GitHub or LinkedIn</span>
      </div>
    );
  }

  if (detection.status === "valid" && detection.platform === "linkedin") {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]",
          className,
        )}
      >
        <LinkedInIcon className="h-3.5 w-3.5 text-[#0A66C2]" />
        <span>LinkedIn</span>
        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-text)]" />
      </div>
    );
  }

  if (detection.status === "valid" && detection.platform === "github") {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]",
          className,
        )}
      >
        <GitHubIcon className="h-3.5 w-3.5 text-[var(--text-primary)]" />
        <span>GitHub</span>
        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-text)]" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 dark:text-amber-300",
        className,
      )}
    >
      <AlertCircle className="h-3.5 w-3.5" />
      <span>Check URL</span>
    </div>
  );
}
