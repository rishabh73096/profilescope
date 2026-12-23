import assert from "node:assert/strict";
import { describe, it } from "node:test";
import robots from "../src/app/robots";
import sitemap from "../src/app/sitemap";
import { BLOG_POSTS } from "../src/lib/blog/posts";
import { PROFILESCOPE_FAQS } from "../src/lib/seo/faqData";
import {
  buildNoIndexMetadata,
  buildPublicMetadata,
} from "../src/lib/seo/metadata";
import {
  getArticleSchema,
  getBreadcrumbSchema,
  getFaqSchema,
  getOrganizationSchema,
  getSoftwareApplicationSchema,
  getWebSiteSchema,
} from "../src/lib/seo/structuredData";

describe("M9 SEO, AEO & GEO Validation", () => {
  it("generates sitemap with only public indexable URLs and no private/auth routes", () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);

    assert.ok(urls.length >= 8 + BLOG_POSTS.length);
    assert.ok(urls.some((u) => u.endsWith("/features")));
    assert.ok(urls.some((u) => u.endsWith("/blog")));

    for (const url of urls) {
      assert.equal(url.includes("/dashboard"), false);
      assert.equal(url.includes("/login"), false);
      assert.equal(url.includes("/register"), false);
      assert.equal(url.includes("/preview"), false);
    }
  });

  it("configures robots.txt to disallow private routes and include sitemap", () => {
    const config = robots();
    assert.ok(typeof config.sitemap === "string" && config.sitemap.endsWith("/sitemap.xml"));
    const rule = Array.isArray(config.rules) ? config.rules[0] : config.rules;
    const disallowed = Array.isArray(rule.disallow) ? rule.disallow : [];
    assert.ok(disallowed.includes("/dashboard/"));
    assert.ok(disallowed.includes("/login"));
    assert.ok(disallowed.includes("/register"));
  });

  it("builds unique public metadata with canonical URLs and OG/Twitter cards", () => {
    const meta = buildPublicMetadata({
      title: "Features",
      description: "Explore ProfileScope features.",
      path: "/features",
    });
    assert.equal(meta.alternates?.canonical?.toString().endsWith("/features"), true);
    assert.equal((meta.openGraph as { type?: string })?.type, "website");
    assert.equal((meta.twitter as { card?: string })?.card, "summary_large_image");
  });

  it("marks private/utility metadata as noindex and nofollow", () => {
    const meta = buildNoIndexMetadata("Dashboard", "Private workspace");
    const robotsObj = meta.robots as { index?: boolean; follow?: boolean };
    assert.equal(robotsObj.index, false);
    assert.equal(robotsObj.follow, false);
  });

  it("produces valid JSON-LD schemas without fabricated ratings or prices", () => {
    const org = getOrganizationSchema();
    const site = getWebSiteSchema();
    const app = getSoftwareApplicationSchema();
    const crumbs = getBreadcrumbSchema([{ name: "Home", path: "/" }]);
    const faq = getFaqSchema(PROFILESCOPE_FAQS);
    const article = getArticleSchema({
      title: BLOG_POSTS[0].title,
      description: BLOG_POSTS[0].description,
      path: `/blog/${BLOG_POSTS[0].slug}`,
      datePublished: BLOG_POSTS[0].publishedAt,
      dateModified: BLOG_POSTS[0].modifiedAt,
      authorName: BLOG_POSTS[0].author,
    });

    assert.equal(org["@type"], "Organization");
    assert.equal(site["@type"], "WebSite");
    assert.equal(app["@type"], "SoftwareApplication");
    assert.equal("aggregateRating" in app, false);
    assert.equal(crumbs["@type"], "BreadcrumbList");
    assert.equal(faq["@type"], "FAQPage");
    assert.equal(faq.mainEntity.length, 10);
    assert.equal(article["@type"], "Article");
  });
});
