import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { FeaturesSection } from "@/components/sections/FeaturesSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPublicMetadata } from "@/lib/seo/metadata";
import { getBreadcrumbSchema } from "@/lib/seo/structuredData";

export const metadata = buildPublicMetadata({
  title: "ProfileScope Features – AI Profile Analysis & Developer Insights",
  description:
    "Explore ProfileScope features including GitHub analytics, LinkedIn profile analysis, AI skill assessment, project intelligence, and professional reports.",
  path: "/features",
  absoluteTitle: true,
  ogImageTitle: "ProfileScope Features & Capabilities",
  keywords: [
    "ProfileScope features",
    "GitHub repository analytics",
    "LinkedIn profile analysis",
    "AI skill assessment",
    "developer portfolio intelligence",
  ],
});

export default function FeaturesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Features", path: "/features" },
        ])}
      />
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-[var(--border-subtle)] py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <p className="font-mono text-xs tracking-[0.18em] text-[var(--accent-text)] uppercase">
              Platform Capabilities
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              AI Profile Analysis &amp; Developer Intelligence
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base text-[var(--text-secondary)] sm:text-lg">
              Combine public GitHub engineering signals with authorized or
              user-provided LinkedIn records into unified technical reports,
              side-by-side comparisons, and downloadable PDFs.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/"
                className="rounded-xl bg-[var(--accent-mint)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90"
              >
                Analyze a Profile
              </Link>
              <Link
                href="/how-it-works"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-subtle)]"
              >
                See How It Works
              </Link>
            </div>
          </div>
        </section>

        <FeaturesSection />
      </main>
      <Footer />
    </div>
  );
}
