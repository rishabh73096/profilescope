import type { ReactNode } from "react";
import { buildNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata = buildNoIndexMetadata(
  "Profile Preview",
  "Private ProfileScope profile preview.",
);

export default function PreviewLayout({ children }: { children: ReactNode }) {
  return children;
}
