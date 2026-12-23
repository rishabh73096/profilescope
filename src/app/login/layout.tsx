import type { ReactNode } from "react";
import { buildNoIndexMetadata } from "@/lib/seo/metadata";

export const metadata = buildNoIndexMetadata(
  "Sign In",
  "Sign in to your ProfileScope account.",
);

export default function LoginLayout({ children }: { children: ReactNode }) {
  return children;
}
