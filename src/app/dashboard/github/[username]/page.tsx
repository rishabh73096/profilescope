import { Suspense } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";

interface GitHubDashboardPageProps {
  params: Promise<{ username: string }>;
}

async function GitHubDashboardLoader({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const decodedUsername = decodeURIComponent(username);
  return <DashboardLayout username={decodedUsername} />;
}

export default function GitHubDashboardPage({
  params,
}: GitHubDashboardPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#080B12] text-sm text-slate-400">
          Loading GitHub analytics dashboard...
        </div>
      }
    >
      <GitHubDashboardLoader params={params} />
    </Suspense>
  );
}
