import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog/posts";
import { seoConfig } from "@/lib/seo/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: { path: string; lastModified: string; priority: number }[] = [
    { path: "/", lastModified: "2026-12-23", priority: 1.0 },
    { path: "/features", lastModified: "2026-12-23", priority: 0.9 },
    { path: "/how-it-works", lastModified: "2026-12-23", priority: 0.8 },
    { path: "/about", lastModified: "2026-12-23", priority: 0.7 },
    { path: "/contact", lastModified: "2026-12-23", priority: 0.6 },
    { path: "/blog", lastModified: "2026-12-22", priority: 0.8 },
    { path: "/privacy-policy", lastModified: "2026-12-23", priority: 0.4 },
    { path: "/terms", lastModified: "2026-12-23", priority: 0.4 },
  ];

  const pageEntries: MetadataRoute.Sitemap = staticPages.map((p) => ({
    url: `${seoConfig.siteUrl}${p.path === "/" ? "" : p.path}`,
    lastModified: new Date(p.lastModified),
    changeFrequency: p.path === "/blog" ? "weekly" : "monthly",
    priority: p.priority,
  }));

  const blogEntries: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${seoConfig.siteUrl}/blog/${post.slug}`,
    lastModified: new Date(post.modifiedAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...pageEntries, ...blogEntries];
}
