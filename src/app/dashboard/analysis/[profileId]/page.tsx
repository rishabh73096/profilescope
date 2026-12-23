import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { AiAnalysisDashboard } from "@/components/analysis/AiAnalysisDashboard";

interface AnalysisPageProps {
  params: Promise<{ profileId: string }>;
}

async function AnalysisLoader({
  params,
}: {
  params: Promise<{ profileId: string }>;
}) {
  const { profileId } = await params;
  return <AiAnalysisDashboard profileId={decodeURIComponent(profileId)} />;
}

export default function AiAnalysisPage({ params }: AnalysisPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-24 text-center text-sm text-[var(--text-secondary)]">
              Loading AI profile intelligence...
            </div>
          }
        >
          <AnalysisLoader params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
