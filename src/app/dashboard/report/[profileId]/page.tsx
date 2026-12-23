import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { UnifiedReportView } from "@/components/report/UnifiedReportView";

interface UnifiedReportPageProps {
  params: Promise<{ profileId: string }>;
}

async function UnifiedReportLoader({
  params,
}: {
  params: Promise<{ profileId: string }>;
}) {
  const { profileId } = await params;
  return <UnifiedReportView profileId={decodeURIComponent(profileId)} />;
}

export default function UnifiedReportPage({ params }: UnifiedReportPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-24 text-center text-sm text-[var(--text-secondary)]">
              Loading unified professional profile report...
            </div>
          }
        >
          <UnifiedReportLoader params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
