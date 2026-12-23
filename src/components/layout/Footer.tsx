import { ProfileScopeLogo } from "@/components/profile/PlatformIcons";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#080B12]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            <a href="#" className="inline-flex items-center gap-2.5">
              <ProfileScopeLogo />
              <span className="text-base font-semibold tracking-tight text-[#F8FAFC]">
                ProfileScope
              </span>
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
              Understand the profile. Discover the potential. Analyze
              professional profiles, explore developer projects, and discover
              technical skills through one intelligent platform.
            </p>
          </div>

          {/* Product Links */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
              Product
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <a href="#product" className="transition-colors hover:text-white">
                  Overview
                </a>
              </li>
              <li>
                <a href="#features" className="transition-colors hover:text-white">
                  Features
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  className="transition-colors hover:text-white"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a href="#about" className="transition-colors hover:text-white">
                  Transparency
                </a>
              </li>
            </ul>
          </div>

          {/* Platforms */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
              Platforms
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <a href="#product" className="transition-colors hover:text-white">
                  LinkedIn Profile Analysis
                </a>
              </li>
              <li>
                <a href="#product" className="transition-colors hover:text-white">
                  GitHub Profile Analysis
                </a>
              </li>
            </ul>
          </div>

          {/* Legal Placeholders */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
              Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <a
                  href="#about"
                  title="Privacy Policy — full legal terms will be published prior to public launch"
                  className="transition-colors hover:text-white"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  title="Terms of Service — full legal terms will be published prior to public launch"
                  className="transition-colors hover:text-white"
                >
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/[0.06] pt-8 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© 2026 ProfileScope. All rights reserved.</p>
          <p>Milestone 1 — Frontend Foundation</p>
        </div>
      </div>
    </footer>
  );
}
