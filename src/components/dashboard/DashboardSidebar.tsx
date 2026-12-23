"use client";

import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  Award,
  Code2,
  FolderGit2,
  LayoutDashboard,
  Lightbulb,
  Menu,
  X,
} from "lucide-react";
import { ProfileScopeLogo } from "@/components/profile/PlatformIcons";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { cn } from "@/lib/utils";
import type { DashboardSectionId } from "@/types/analytics";

const NAV_ITEMS: {
  id: DashboardSectionId;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "repositories", label: "Repositories", icon: FolderGit2 },
  { id: "languages", label: "Languages", icon: Code2 },
  { id: "activity", label: "Activity", icon: Activity },
  { id: "top-projects", label: "Top Projects", icon: Award },
  { id: "insights", label: "Developer Insights", icon: Lightbulb },
];

interface DashboardSidebarProps {
  activeSection: DashboardSectionId;
  onSelectSection: (section: DashboardSectionId) => void;
  mobileOpen: boolean;
  onToggleMobile: () => void;
}

export function DashboardSidebar({
  activeSection,
  onSelectSection,
  mobileOpen,
  onToggleMobile,
}: DashboardSidebarProps) {
  const handleSelect = (id: DashboardSectionId) => {
    onSelectSection(id);
    if (mobileOpen) {
      onToggleMobile();
    }
    const target = document.getElementById(`section-${id}`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 py-2">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[var(--text-primary)]"
          >
            <ProfileScopeLogo />
            <span className="text-base font-semibold tracking-tight">
              ProfileScope
            </span>
          </Link>
        </div>

        <p className="mt-6 px-2 font-mono text-[10px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase">
          GitHub Analytics
        </p>

        <nav aria-label="Dashboard sections" className="mt-2 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer",
                  isActive
                    ? "border-[var(--accent-text)]/30 bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                    : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]",
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive
                      ? "text-[var(--accent-text)]"
                      : "text-[var(--text-muted)]",
                  )}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-[var(--text-muted)]">Theme</span>
          <ThemeSwitcher />
        </div>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Profile Search</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-canvas)] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 px-4 backdrop-blur-sm lg:hidden">
        <Link
          href="/"
          className="flex items-center gap-2 text-[var(--text-primary)]"
        >
          <ProfileScopeLogo className="h-6 w-6" />
          <span className="text-sm font-semibold">ProfileScope</span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeSwitcher />
          <button
            type="button"
            onClick={onToggleMobile}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close dashboard menu" : "Open dashboard menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onToggleMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 border-r border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            {sidebarContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
