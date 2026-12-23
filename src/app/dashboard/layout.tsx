import type { ReactNode } from "react";
import { buildNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata = buildNoIndexMetadata(
  "Dashboard",
  "Private ProfileScope analytics, reports, and account workspace.",
);

export default function DashboardRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
