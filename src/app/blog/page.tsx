import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { JsonLd } from "@/components/seo/JsonLd";
import { BLOG_POSTS } from "@/lib/blog/posts";
import { buildPublicMetadata } from "@/lib/seo/metadata";
import { getBreadcrumbSchema } from "@/lib/seo/structuredData";

export const metadata = buildPublicMetadata({
  title: "ProfileScope Blog – Developer Analytics & Profile Intelligence",
  description:
    "Technical guides on GitHub profile analysis, LinkedIn PDF import workflows, and evidence-based AI skill assessment.",
  path: "/blog",
  ogImageTitle: "ProfileScope Blog & Resources",
});

export default function BlogIndexPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ])}
      />
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <p className="font-mono text-xs tracking-[0.18em] text-[var(--accent-text)] uppercase">
          Resources &amp; Guides
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          ProfileScope Blog
        </h1>
        <p className="mt-3 max-w-2xl text-base text-[var(--text-secondary)]">
          Guides on interpreting public GitHub developer data, authorized
          LinkedIn imports, and evidence-grounded AI assessments.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.slug}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--border-subtle)]"
            >
              <div>
                <span className="font-mono text-[11px] text-[var(--accent-text)]">
                  {post.category}
                </span>
                <h2 className="mt-2 text-lg font-semibold text-[var(--text-primary)]">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="hover:text-[var(--accent-text)]"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {post.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
                <time dateTime={post.publishedAt}>{post.publishedAt}</time>
                <span>{post.readingTime}</span>
              </div>
            </article>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
