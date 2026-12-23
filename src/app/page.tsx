import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { PlatformsSection } from "@/components/sections/PlatformsSection";
import { FeaturesSection } from "@/components/sections/FeaturesSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { PrivacySection } from "@/components/sections/PrivacySection";
import { CTASection } from "@/components/sections/CTASection";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[#080B12]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <PlatformsSection />
        <FeaturesSection />
        <HowItWorksSection />
        <PrivacySection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
