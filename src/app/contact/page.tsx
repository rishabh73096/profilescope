import Link from "next/link";
import { Mail, MessageSquare } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPublicMetadata } from "@/lib/seo/metadata";
import { getBreadcrumbSchema } from "@/lib/seo/structuredData";

export const metadata = buildPublicMetadata({
  title: "Contact ProfileScope – Get in Touch",
  description:
    "Contact the ProfileScope team for product questions, support, feedback, and partnership enquiries.",
  path: "/contact",
  absoluteTitle: true,
  ogImageTitle: "Contact ProfileScope",
});

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <p className="font-mono text-xs tracking-[0.18em] text-[var(--accent-text)] uppercase">
          Contact
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Contact ProfileScope
        </h1>
        <p className="mt-4 max-w-2xl text-base text-[var(--text-secondary)]">
          Have questions about GitHub analytics, LinkedIn PDF imports, data
          privacy, or product feedback? Reach out through the channels below.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <Mail className="h-5 w-5 text-[var(--accent-text)]" />
            <h2 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
              Product &amp; Support Enquiries
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Email us at{" "}
              <a
                href="mailto:rishabhtiwari73096@gmail.com"
                className="font-mono text-[var(--accent-text)] hover:underline"
              >
                rishabhtiwari73096@gmail.com
              </a>
              .
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <MessageSquare className="h-5 w-5 text-[var(--accent-text)]" />
            <h2 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
              Documentation &amp; Privacy
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Review our{" "}
              <Link
                href="/privacy-policy"
                className="text-[var(--accent-text)] hover:underline"
              >
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="text-[var(--accent-text)] hover:underline">
                Terms of Service
              </Link>{" "}
              for details on data handling.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
