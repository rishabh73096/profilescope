"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, Settings, X } from "lucide-react";
import { LogoutConfirmModal } from "@/components/auth/LogoutConfirmModal";
import { useAuth } from "@/components/auth/AuthProvider";
import { ProfileScopeLogo } from "@/components/profile/PlatformIcons";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";

const NAV_LINKS = [
  { label: "Features", href: "/features" },
  { label: "Resume Fixer", href: "/dashboard/resume" },
  { label: "ATS Score", href: "/dashboard/ats" },
  { label: "Compare", href: "/dashboard/compare" },
  { label: "About", href: "/about" },
];

export function Navbar() {
  const router = useRouter();
  const { user, isLoading: authLoading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleGetStarted = () => {
    setMobileOpen(false);
    const input = document.getElementById("profile-url-input");
    if (input) {
      input.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => {
        (input as HTMLInputElement).focus();
      }, 350);
    } else {
      router.push("/");
    }
  };

  const handleLogoutConfirm = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      setLogoutModalOpen(false);
      setMobileOpen(false);
      router.replace("/");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[var(--text-primary)] transition-opacity hover:opacity-85"
        >
          <ProfileScopeLogo />
          <span className="text-base font-semibold tracking-tight">
            ProfileScope
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <ThemeSwitcher />

          {authLoading ? (
            <div className="h-8 w-28 animate-pulse rounded-lg bg-[var(--bg-surface)]" />
          ) : user ? (
            <>
              <Link
                href="/dashboard"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                <span>Dashboard</span>
              </Link>
              <Link
                href="/dashboard/settings"
                aria-label="Account settings"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <Settings className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setLogoutModalOpen(true)}
                aria-label="Sign out"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:text-red-500 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                Login
              </Link>
              <button
                type="button"
                onClick={handleGetStarted}
                className="rounded-lg bg-[var(--accent-mint)] px-4 py-1.5 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90 cursor-pointer"
              >
                Get Started
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeSwitcher />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-4">
            {authLoading ? (
            <div className="h-8 w-28 animate-pulse rounded-lg bg-[var(--bg-surface)]" />
          ) : user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-lg bg-[var(--accent-mint)] px-4 py-2 text-center text-sm font-semibold text-[var(--accent-ink)]"
                >
                  Dashboard
                </Link>
                <Link
                  href="/dashboard/settings"
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-center text-sm font-medium text-[var(--text-primary)]"
                >
                  Account Settings
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setLogoutModalOpen(true);
                  }}
                  className="w-full rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-700 dark:text-red-300"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-center text-sm font-medium text-[var(--text-primary)]"
                >
                  Login
                </Link>
                <button
                  type="button"
                  onClick={handleGetStarted}
                  className="w-full rounded-lg bg-[var(--accent-mint)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)]"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      ) : null}

      <LogoutConfirmModal
        open={logoutModalOpen}
        isLoading={isLoggingOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleLogoutConfirm}
      />
    </header>
  );
}
