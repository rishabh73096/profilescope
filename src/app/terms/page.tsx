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
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-16 text-sm leading-relaxed text-[var(--text-secondary)] sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
          Terms of Service
        </h1>
        <p>
          ProfileScope provides informational developer analytics and
          AI-assisted profile summaries based on public GitHub metadata and
          user-provided LinkedIn documents.
        </p>
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Assessment Disclaimers
        </h2>
        <p>
          AI-generated insights and skill evidence labels are interpretive aids
          and do not constitute independently verified background checks,
          employment verification, or guarantees of job suitability.
        </p>
      </main>
      <Footer />
    </div>
  );
}
