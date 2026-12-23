"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ProfileScopeLogo } from "@/components/profile/PlatformIcons";

const NAV_LINKS = [
  { label: "Product", href: "#product" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "About", href: "#about" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signInNotice, setSignInNotice] = useState(false);

  const handleGetStarted = () => {
    setMobileOpen(false);
    const input = document.getElementById("profile-url-input");
    if (input) {
      input.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => {
        (input as HTMLInputElement).focus();
      }, 350);
    }
  };

  const handleSignIn = () => {
    setSignInNotice(true);
    window.setTimeout(() => setSignInNotice(false), 3200);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#080B12]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Logo & Wordmark */}
        <a
          href="#"
          className="flex items-center gap-2.5 text-[#F8FAFC] transition-opacity hover:opacity-90"
        >
          <ProfileScopeLogo />
          <span className="text-base font-semibold tracking-tight">
            ProfileScope
          </span>
        </a>

        {/* Center: Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-400 transition-colors hover:text-[#F8FAFC]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="relative hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={handleSignIn}
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white cursor-pointer"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={handleGetStarted}
            className="rounded-lg bg-[#3B82F6] px-4 py-2 text-sm font-medium text-white shadow-sm shadow-[#3B82F6]/20 transition-colors hover:bg-[#2563EB] cursor-pointer"
          >
            Get Started
          </button>

          {signInNotice ? (
            <div
              role="status"
              className="absolute top-12 right-0 w-64 rounded-lg border border-white/[0.1] bg-[#111827] px-3.5 py-2.5 text-xs text-slate-300 shadow-xl"
            >
              Account sign-in is planned for a future milestone. Try the URL
              analyzer below in the meantime.
            </div>
          ) : null}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-300 transition-colors hover:text-white md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div className="border-t border-white/[0.06] bg-[#080B12] px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.04] hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-white/[0.06] pt-4">
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full rounded-lg border border-white/[0.1] bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/[0.06]"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={handleGetStarted}
              className="w-full rounded-lg bg-[#3B82F6] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2563EB]"
            >
              Get Started
            </button>

            {signInNotice ? (
              <p
                role="status"
                className="mt-1 rounded-lg border border-white/[0.08] bg-[#111827] px-3 py-2 text-xs text-slate-300"
              >
                Account sign-in is planned for a future milestone.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
