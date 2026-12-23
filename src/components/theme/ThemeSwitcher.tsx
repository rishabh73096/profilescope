"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/utils";

export function ThemeSwitcher({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  const handleToggle = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label="Toggle color theme"
      title="Toggle color theme"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 cursor-pointer",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent-mint)] text-[var(--accent-ink)] transition-colors dark:bg-transparent dark:text-[var(--text-muted)]"
      >
        <Sun className="h-3.5 w-3.5" />
      </span>
      <span
        aria-hidden="true"
        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors dark:bg-[var(--accent-mint)] dark:text-[var(--accent-ink)]"
      >
        <Moon className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}
