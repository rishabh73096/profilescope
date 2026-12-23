import { CheckCircle2, AlertCircle } from "lucide-react";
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
          "inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs font-medium text-slate-400",
          className,
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
        <span>LinkedIn or GitHub</span>
      </div>
    );
  }

  if (detection.status === "valid" && detection.platform === "linkedin") {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border border-[#3B82F6]/35 bg-[#3B82F6]/12 px-2.5 py-1 text-xs font-medium text-blue-300",
          className,
        )}
      >
        <LinkedInIcon className="h-3.5 w-3.5 text-[#3B82F6]" />
        <span>LinkedIn</span>
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
      </div>
    );
  }

  if (detection.status === "valid" && detection.platform === "github") {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/[0.08] px-2.5 py-1 text-xs font-medium text-slate-100",
          className,
        )}
      >
        <GitHubIcon className="h-3.5 w-3.5 text-white" />
        <span>GitHub</span>
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300",
        className,
      )}
    >
      <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
      <span>Check URL</span>
    </div>
  );
}
