import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { LinkedInImportClient } from "@/components/linkedin/LinkedInImportClient";

interface LinkedInImportPageProps {
  searchParams: Promise<{ url?: string; username?: string }>;
}

async function LinkedInImportLoader({
  searchParams,
}: {
  searchParams: Promise<{ url?: string; username?: string }>;
}) {
  const params = await searchParams;
  return (
    <LinkedInImportClient
      initialProfileUrl={params.url ?? null}
      initialUsername={params.username ?? null}
    />
  );
}

export default function LinkedInImportPage({
  searchParams,
}: LinkedInImportPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-24 text-center text-sm text-[var(--text-secondary)]">
              Loading LinkedIn import workspace...
            </div>
          }
        >
          <LinkedInImportLoader searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
