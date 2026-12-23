import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: number | string;
  sublabel?: string;
  icon?: ReactNode;
  className?: string;
}

export function StatCard({
  label,
  value,
  sublabel,
  icon,
  className,
}: StatCardProps) {
  const formattedValue =
    typeof value === "number" ? value.toLocaleString() : value;

  return (
    <div
      className={cn(
        "rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </span>
        {icon ? <span className="text-[var(--text-muted)]">{icon}</span> : null}
      </div>
      <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
        {formattedValue}
      </p>
      {sublabel ? (
        <p className="mt-1 text-[11px] text-[var(--text-muted)]">{sublabel}</p>
      ) : null}
    </div>
  );
}
