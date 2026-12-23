import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { PrivacySection } from "@/components/sections/PrivacySection";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPublicMetadata } from "@/lib/seo/metadata";
import { getBreadcrumbSchema } from "@/lib/seo/structuredData";

export const metadata = buildPublicMetadata({
  title: "About ProfileScope – Professional Profile Intelligence Platform",
  description:
    "Discover ProfileScope, a platform designed to help users understand professional experience, technical skills, developer activity, and project portfolios.",
  path: "/about",
  absoluteTitle: true,
  ogImageTitle: "About ProfileScope",
});

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-[var(--border-subtle)] py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <p className="font-mono text-xs tracking-[0.18em] text-[var(--accent-text)] uppercase">
              About ProfileScope
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              Understand the profile. Discover the potential.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              ProfileScope was built for recruiters, hiring managers,
              developers, and technical teams who need clear, source-attributed
              context across GitHub codebases and LinkedIn career history.
            </p>
            <div className="mt-6 flex flex-wrap gap-4 text-sm">
              <Link href="/features" className="text-[var(--accent-text)] hover:underline">
                View Features
              </Link>
              <Link href="/blog" className="text-[var(--accent-text)] hover:underline">
                Read Technical Articles
              </Link>
              <Link href="/contact" className="text-[var(--accent-text)] hover:underline">
                Contact Us
              </Link>
            </div>
          </div>
        </section>

        <PrivacySection />
      </main>
      <Footer />
    </div>
  );
}
