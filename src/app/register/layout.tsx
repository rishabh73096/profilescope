import type { ReactNode } from "react";
import { buildNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata = buildNoIndexMetadata(
  "Create Account",
  "Register for a ProfileScope account.",
);

export default function RegisterLayout({ children }: { children: ReactNode }) {
  return children;
}
