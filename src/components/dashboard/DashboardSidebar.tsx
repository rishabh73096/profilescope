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
        <Link
          href="/"
          className="flex items-center gap-2.5 px-2 py-2 text-[#F8FAFC] transition-opacity hover:opacity-90"
        >
          <ProfileScopeLogo />
          <span className="text-base font-semibold tracking-tight">
            ProfileScope
          </span>
        </Link>

        <p className="mt-6 px-2 font-mono text-[10px] font-medium tracking-[0.16em] text-slate-500 uppercase">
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
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer",
                  isActive
                    ? "bg-[#3B82F6]/15 text-blue-300 border border-[#3B82F6]/30"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100 border border-transparent",
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-[#3B82F6]" : "text-slate-500",
                  )}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/[0.06] pt-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/[0.16] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-slate-400" />
          <span>Back to Profile Search</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/[0.06] bg-[#080B12] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Top Bar Toggle */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/[0.06] bg-[#080B12]/90 px-4 backdrop-blur-md lg:hidden">
        <Link href="/" className="flex items-center gap-2 text-[#F8FAFC]">
          <ProfileScopeLogo className="h-6 w-6" />
          <span className="text-sm font-semibold">ProfileScope</span>
        </Link>

        <button
          type="button"
          onClick={onToggleMobile}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close dashboard menu" : "Open dashboard menu"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-300"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onToggleMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 border-r border-white/[0.08] bg-[#080B12]">
            {sidebarContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
