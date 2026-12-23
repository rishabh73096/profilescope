import { Suspense } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GitHubPreviewClient } from "@/components/profile/GitHubPreviewClient";

interface GitHubPreviewPageProps {
  params: Promise<{ username: string }>;
}

async function GitHubPreviewLoader({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const decodedUsername = decodeURIComponent(username);
  return <GitHubPreviewClient username={decodedUsername} />;
}

export default function GitHubPreviewPage({ params }: GitHubPreviewPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl px-4 py-24 text-center text-sm text-[var(--text-secondary)]">
              Loading GitHub profile preview...
            </div>
          }
        >
          <GitHubPreviewLoader params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
