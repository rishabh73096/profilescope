import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ProfileScope — Professional Profile Intelligence",
  description:
    "Analyze LinkedIn and GitHub profiles to explore professional experience, developer projects, technical skills, and public activity.",
  keywords: [
    "ProfileScope",
    "LinkedIn profile analysis",
    "GitHub profile analysis",
    "technical recruiting",
    "developer portfolio intelligence",
  ],
  openGraph: {
    title: "ProfileScope — Professional Profile Intelligence",
    description:
      "Analyze LinkedIn and GitHub profiles to explore professional experience, developer projects, technical skills, and public activity.",
    type: "website",
    siteName: "ProfileScope",
  },
  twitter: {
    card: "summary_large_image",
    title: "ProfileScope — Professional Profile Intelligence",
    description:
      "Analyze LinkedIn and GitHub profiles to explore professional experience, developer projects, technical skills, and public activity.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full`}
    >
      <body className="min-h-full flex flex-col bg-[#080B12] text-[#F8FAFC] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
