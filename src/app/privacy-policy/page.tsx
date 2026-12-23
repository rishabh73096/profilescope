import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPublicMetadata } from "@/lib/seo/metadata";
import { getBreadcrumbSchema } from "@/lib/seo/structuredData";

export const metadata = buildPublicMetadata({
  title: "Privacy Policy",
  description:
    "Read how ProfileScope handles public GitHub data, consented LinkedIn imports, user accounts, and saved reports.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy-policy" },
        ])}
      />
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-4xl">
          <p className="font-mono text-xs font-medium tracking-[0.14em] text-[var(--accent-text)] uppercase">
            Legal &amp; Data Handling
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Privacy Policy
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-[var(--text-muted)]">
            <span>Last Updated: December 23, 2026</span>
            <span>·</span>
            <span>Founded by Rishabh Tiwari</span>
          </div>

          <div className="mt-8 space-y-8 border-t border-[var(--border-subtle)] pt-8 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            <section className="space-y-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                1. Overview
              </h2>
              <p>
                ProfileScope, founded by Rishabh Tiwari, is a professional
                profile intelligence platform. This Privacy Policy explains what
                information we process when you analyze GitHub or LinkedIn
                profiles, create an account, or save reports.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                2. Information We Process
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="text-[var(--text-primary)]">
                    GitHub Public Data:
                  </strong>{" "}
                  When you submit a GitHub username, we retrieve publicly
                  accessible profile details, repositories, language byte
                  counts, and recent public events via the official GitHub REST
                  API. Private repositories are never accessed.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">
                    LinkedIn User-Provided Imports:
                  </strong>{" "}
                  LinkedIn profile information is processed only when you
                  explicitly upload a LinkedIn PDF export, submit details
                  manually, or authorize official LinkedIn OpenID Connect
                  OAuth. We never scrape private LinkedIn pages.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">
                    Account Information:
                  </strong>{" "}
                  If you register for an account, we store your name, email
                  address, and a salted password hash (`bcryptjs`), along with
                  profiles, reports, PDF export records, and comparisons you
                  choose to save.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                3. AI Processing &amp; Third-Party Services
              </h2>
              <p>
                When you request an AI profile assessment or comparison,
                structured profile metadata (excluding account passwords or
                authentication tokens) is sent to the configured Gemini AI
                provider solely to generate your requested analysis.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                4. Security &amp; Cookies
              </h2>
              <p>
                Authentication uses short-lived access tokens and rotating
                refresh tokens stored in `HttpOnly`, `SameSite=Lax` cookies.
                Theme preferences (`light`, `dark`, or `system`) are stored
                locally in your browser.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                5. Your Rights &amp; Data Deletion
              </h2>
              <p>
                You can delete individual saved profiles, reports, PDF records,
                and comparisons from your{" "}
                <Link
                  href="/dashboard"
                  className="text-[var(--accent-text)] hover:underline"
                >
                  Dashboard
                </Link>
                , or permanently delete your entire account and all associated
                records from{" "}
                <Link
                  href="/dashboard/settings"
                  className="text-[var(--accent-text)] hover:underline"
                >
                  Account Settings
                </Link>
                .
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                6. Contact
              </h2>
              <p>
                For privacy questions or data requests, reach out via our{" "}
                <Link
                  href="/contact"
                  className="text-[var(--accent-text)] hover:underline"
                >
                  Contact page
                </Link>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
