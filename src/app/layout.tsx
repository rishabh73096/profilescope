import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { GoogleAnalytics } from "@/components/seo/GoogleAnalytics";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { MotionProvider, PageTransition } from "@/components/ui/MotionPrimitives";
import { seoConfig } from "@/lib/seo/config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(seoConfig.siteUrl),
  applicationName: seoConfig.siteName,
  title: {
    default: seoConfig.defaultTitle,
    template: seoConfig.titleTemplate,
  },
  description: seoConfig.defaultDescription,
  authors: [{ name: seoConfig.creator }],
  creator: seoConfig.creator,
  publisher: seoConfig.publisher,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  verification: {
    ...(seoConfig.googleVerification
      ? { google: seoConfig.googleVerification }
      : {}),
    ...(seoConfig.bingVerification
      ? { other: { "msvalidate.01": seoConfig.bingVerification } }
      : {}),
  },
};

const THEME_INIT_SCRIPT = `
(function(){
  try {
    var pref = localStorage.getItem('profilescope-theme') || 'system';
    var dark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-clip">
        <GoogleAnalytics />
        <ThemeProvider>
          <MotionProvider>
            <AuthProvider>
              <PageTransition>{children}</PageTransition>
            </AuthProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
