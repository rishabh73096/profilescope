import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { CTASection } from "@/components/sections/CTASection";
import { FaqSection } from "@/components/sections/FaqSection";
import { FeaturesSection } from "@/components/sections/FeaturesSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { PlatformsSection } from "@/components/sections/PlatformsSection";
import { PrivacySection } from "@/components/sections/PrivacySection";
import { ResumeFixerSection } from "@/components/sections/ResumeFixerSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { seoConfig } from "@/lib/seo/config";
import { PROFILESCOPE_FAQS } from "@/lib/seo/faqData";
import { buildPublicMetadata } from "@/lib/seo/metadata";
import {
  getFaqSchema,
  getOrganizationSchema,
  getSoftwareApplicationSchema,
  getWebSiteSchema,
} from "@/lib/seo/structuredData";

export const metadata = buildPublicMetadata({
  title: seoConfig.defaultTitle,
  description: seoConfig.defaultDescription,
  path: "/",
  absoluteTitle: true,
  keywords: [
    "AI profile analyzer",
    "GitHub profile analyzer",
    "LinkedIn profile analyzer",
    "developer analytics",
    "AI skills assessment",
    "ProfileScope",
  ],
});

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <JsonLd data={getOrganizationSchema()} />
      <JsonLd data={getWebSiteSchema()} />
      <JsonLd data={getSoftwareApplicationSchema()} />
      <JsonLd data={getFaqSchema(PROFILESCOPE_FAQS)} />
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <PlatformsSection />
        <FeaturesSection />
        <ResumeFixerSection />
        <HowItWorksSection />
        <PrivacySection />
        <FaqSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
