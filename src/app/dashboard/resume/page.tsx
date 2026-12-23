import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ResumeAnalyzerClient } from "@/components/resume/ResumeAnalyzerClient";

export const metadata: Metadata = {
  title: "Resume Analyzer & AI Fixer",
  description:
    "Audit your resume with AI for spelling mistakes, ATS readiness, section-by-section gaps, bullet rewrites, and role-specific skills optimization.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResumeAnalyzerPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar />
      <ResumeAnalyzerClient />
      <Footer />
    </div>
  );
}
