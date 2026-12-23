import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProfileCompareClient } from "@/components/compare/ProfileCompareClient";

export default function ComparePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-24 text-center text-sm text-[var(--text-secondary)]">
              Loading profile comparison...
            </div>
          }
        >
          <ProfileCompareClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
