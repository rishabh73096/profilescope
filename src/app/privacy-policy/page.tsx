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
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-16 text-sm leading-relaxed text-[var(--text-secondary)] sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
          Privacy Policy
        </h1>
        <p>
          ProfileScope analyzes only publicly accessible GitHub REST API data
          and user-consented LinkedIn exports or manual entries. We do not
          scrape private LinkedIn pages or access private repositories without
          authorization.
        </p>
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Account &amp; Saved Report Data
        </h2>
        <p>
          When you create an account and explicitly save profiles, unified
          reports, PDF history, or comparisons, those records are stored solely
          for your account. You may delete individual records or your entire
          account from Account Settings at any time.
        </p>
      </main>
      <Footer />
    </div>
  );
}
