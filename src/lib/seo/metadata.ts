import type { Metadata } from "next";
import { seoConfig } from "./config";

interface BuildPublicMetadataOptions {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  keywords?: string[];
  ogImageTitle?: string;
}

export function buildPublicMetadata(
  options: BuildPublicMetadataOptions,
): Metadata {
  const canonicalUrl = `${seoConfig.siteUrl}${options.path === "/" ? "" : options.path}`;
  const ogImageUrl = options.ogImageTitle
    ? `${seoConfig.siteUrl}/api/og?title=${encodeURIComponent(options.ogImageTitle)}`
    : `${seoConfig.siteUrl}/opengraph-image`;

  return {
    title: options.absoluteTitle ? { absolute: options.title } : options.title,
    description: options.description,
    keywords: options.keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: options.type ?? "website",
      title: options.title,
      description: options.description,
      url: canonicalUrl,
      siteName: seoConfig.siteName,
      locale: seoConfig.locale,
      ...(options.publishedTime ? { publishedTime: options.publishedTime } : {}),
      ...(options.modifiedTime ? { modifiedTime: options.modifiedTime } : {}),
      ...(options.authors ? { authors: options.authors } : {}),
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${options.title} — ProfileScope`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: options.title,
      description: options.description,
      images: [ogImageUrl],
      ...(seoConfig.twitterHandle ? { creator: seoConfig.twitterHandle } : {}),
    },
  };
}

export function buildNoIndexMetadata(
  title: string,
  description: string,
): Metadata {
  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
      },
    },
  };
}
