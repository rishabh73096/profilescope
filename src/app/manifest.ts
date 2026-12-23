import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ProfileScope — Professional Profile Intelligence",
    short_name: "ProfileScope",
    description:
      "Analyze GitHub and LinkedIn profiles with AI. Explore technical skills, projects, developer analytics, and career insights.",
    start_url: "/",
    display: "standalone",
    background_color: "#101713",
    theme_color: "#101713",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/favicon.ico",
        sizes: "32x32",
        type: "image/x-icon",
      },
    ],
  };
}
