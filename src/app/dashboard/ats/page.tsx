import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { AtsScoreClient } from "@/components/resume/AtsScoreClient";

export const metadata: Metadata = {
  title: "ATS Score Checker",
  description:
    "Check your resume ATS compatibility percentage, keyword match against a job description, and section-by-section scores.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AtsScorePage() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar />
      <AtsScoreClient />
      <Footer />
    </div>
  );
}
