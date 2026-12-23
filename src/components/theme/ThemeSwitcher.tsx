"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/utils";

export function ThemeSwitcher({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const handleToggle = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 cursor-pointer",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors",
          !isDark
            ? "bg-[var(--accent-mint)] text-[var(--accent-ink)]"
            : "text-[var(--text-muted)]",
        )}
      >
        <Sun className="h-3.5 w-3.5" />
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors",
          isDark
            ? "bg-[var(--accent-mint)] text-[var(--accent-ink)]"
            : "text-[var(--text-muted)]",
        )}
      >
        <Moon className="h-3.5 w-3.5" />
      </span>
    </button >
  );
}
