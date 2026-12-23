const RAW_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
  "https://profilescope.example.com";

export const seoConfig = {
  siteName: "ProfileScope",
  siteUrl: RAW_SITE_URL,
  defaultTitle: "ProfileScope – AI-Powered GitHub & LinkedIn Profile Analyzer",
  titleTemplate: "%s | ProfileScope",
  defaultDescription:
    "Analyze GitHub and LinkedIn profiles with AI. Explore technical skills, professional experience, projects, developer analytics, and career insights in one report.",
  locale: "en_US",
  creator: "ProfileScope",
  publisher: "ProfileScope",
  twitterHandle: process.env.NEXT_PUBLIC_TWITTER_HANDLE?.trim() || undefined,
  googleVerification:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined,
  bingVerification:
    process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() || undefined,
  gaMeasurementId:
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || undefined,
};
