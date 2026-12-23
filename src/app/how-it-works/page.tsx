import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPublicMetadata } from "@/lib/seo/metadata";
import { getBreadcrumbSchema } from "@/lib/seo/structuredData";

export const metadata = buildPublicMetadata({
  title: "How ProfileScope Works – Professional Profile Intelligence",
  description:
    "Learn how ProfileScope analyzes GitHub and LinkedIn information to generate structured professional insights, technical assessments, and career recommendations.",
  path: "/how-it-works",
  absoluteTitle: true,
  ogImageTitle: "How ProfileScope Works",
  keywords: [
    "how ProfileScope works",
    "GitHub profile analyzer",
    "LinkedIn PDF import",
    "AI career insights",
  ],
});

export default function HowItWorksPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "How It Works", path: "/how-it-works" },
        ])}
      />
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-[var(--border-subtle)] py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <p className="font-mono text-xs tracking-[0.18em] text-[var(--accent-text)] uppercase">
              Workflow &amp; Architecture
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              How ProfileScope Analyzes Profiles
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base text-[var(--text-secondary)] sm:text-lg">
              From URL validation and public GitHub REST API retrieval to
              consented LinkedIn PDF parsing and evidence-backed Gemini AI
              evaluation.
            </p>
          </div>
        </section>

        <HowItWorksSection />

        <section className="py-16">
          <div className="mx-auto max-w-4xl space-y-6 px-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:px-6 lg:px-8">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              Evidence-First Processing
            </h2>
            <p>
              ProfileScope never scrapes private LinkedIn pages or fabricates
              missing profile fields. GitHub metrics are computed directly from
              public REST API endpoints, while LinkedIn details are imported via
              user-uploaded PDFs, manual entry, or official OAuth.
            </p>
            <div className="pt-2">
              <Link
                href="/features"
                className="text-sm font-medium text-[var(--accent-text)] hover:underline"
              >
                Explore all ProfileScope features →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
