import Link from "next/link";
import { ProfileScopeLogo } from "@/components/profile/PlatformIcons";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <ProfileScopeLogo />
              <span className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                ProfileScope
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              Evidence-based developer intelligence and professional profile
              reporting across GitHub and authorized LinkedIn sources.
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold tracking-wider text-[var(--text-primary)] uppercase">
              Product
            </h3>
            <ul className="mt-3.5 space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link href="/features" className="hover:text-[var(--text-primary)]">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-[var(--text-primary)]">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/dashboard/resume" className="hover:text-[var(--text-primary)]">
                  Resume Analyzer &amp; Fixer
                </Link>
              </li>
              <li>
                <Link href="/dashboard/ats" className="hover:text-[var(--text-primary)]">
                  ATS Score Checker
                </Link>
              </li>
              <li>
                <Link href="/dashboard/compare" className="hover:text-[var(--text-primary)]">
                  Compare Profiles
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-[var(--text-primary)]">
                  Blog
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-[var(--text-primary)] uppercase">
              Company &amp; Support
            </h3>
            <ul className="mt-3.5 space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link href="/about" className="hover:text-[var(--text-primary)]">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--text-primary)]">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/dashboard/linkedin/import" className="hover:text-[var(--text-primary)]">
                  LinkedIn Import
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold tracking-wider text-[var(--text-primary)] uppercase">
              Legal
            </h3>
            <ul className="mt-3.5 space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link href="/privacy-policy" className="hover:text-[var(--text-primary)]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[var(--text-primary)]">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <p>© 2026 ProfileScope. All rights reserved.</p>
          <p>Evidence-Based Professional Profile Intelligence</p>
        </div>
      </div>
    </footer>
  );
}
