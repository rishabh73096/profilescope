import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPublicMetadata } from "@/lib/seo/metadata";
import { getBreadcrumbSchema } from "@/lib/seo/structuredData";

export const metadata = buildPublicMetadata({
  title: "Terms of Service",
  description:
    "Review ProfileScope's terms of service, acceptable use boundaries, and AI assessment disclaimers.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Terms of Service", path: "/terms" },
        ])}
      />
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-4xl">
          <p className="font-mono text-xs font-medium tracking-[0.14em] text-[var(--accent-text)] uppercase">
            Legal &amp; Usage Terms
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Terms of Service
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-[var(--text-muted)]">
            <span>Last Updated: December 23, 2026</span>
            <span>·</span>
            <span>Founded by Rishabh Tiwari</span>
          </div>

          <div className="mt-8 space-y-8 border-t border-[var(--border-subtle)] pt-8 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            <section className="space-y-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                1. Acceptance of Terms
              </h2>
              <p>
                By accessing or using ProfileScope (founded by Rishabh Tiwari),
                you agree to these Terms of Service and our{" "}
                <Link
                  href="/privacy-policy"
                  className="text-[var(--accent-text)] hover:underline"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                2. Permitted Use &amp; Data Sources
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  You may use ProfileScope to review publicly accessible GitHub
                  profiles and LinkedIn documents that you own or are authorized
                  to upload and analyze.
                </li>
                <li>
                  You agree not to use ProfileScope for unauthorized scraping,
                  automated abuse, credential stuffing, or circumventing
                  third-party platform terms.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                3. AI &amp; Assessment Disclaimers
              </h2>
              <p>
                AI-generated summaries, skill evidence labels, project notes,
                and profile comparisons are informational tools derived from
                available metadata and user-provided records. They do not
                constitute independently verified background checks, employment
                verification, or guarantees of candidate suitability or hiring
                outcomes.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                4. Accounts &amp; Content Ownership
              </h2>
              <p>
                You retain ownership of any LinkedIn PDF exports or manual
                profile information you import. You are responsible for keeping
                your account credentials secure and may delete your account at
                any time from Account Settings.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                5. Service Availability &amp; Changes
              </h2>
              <p>
                ProfileScope relies on external services including the GitHub
                REST API and configured AI providers, whose availability and
                rate limits may affect real-time results. We may update these
                terms as the platform evolves, with the latest revision date
                shown at the top of this page.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                6. Contact
              </h2>
              <p>
                Questions about these terms can be sent through our{" "}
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
