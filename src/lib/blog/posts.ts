export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  modifiedAt: string;
  author: string;
  readingTime: string;
  category: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "how-github-profile-analysis-works",
    title: "How GitHub Profile Analysis Works Without Guessing Developer Skill",
    description:
      "Learn how ProfileScope inspects public GitHub repositories, language byte counts, and recent events while avoiding misleading vanity metrics.",
    publishedAt: "2026-12-10",
    modifiedAt: "2026-12-20",
    author: "ProfileScope Engineering",
    readingTime: "4 min read",
    category: "Developer Analytics",
    sections: [
      {
        heading: "Public GitHub Data vs. Vanity Metrics",
        paragraphs: [
          "Public GitHub profiles provide valuable engineering signals—such as original versus forked repositories, language byte distribution, repository descriptions, topics, and recent public events. However, raw counts like stars or followers do not automatically measure individual technical proficiency.",
          "ProfileScope retrieves public GitHub metadata through the official GitHub REST API, separates original repositories from forks by default in primary analysis, and preserves null values whenever public information is absent.",
        ],
      },
      {
        heading: "Why Language Byte Counts Are Not Skill Scores",
        paragraphs: [
          "A repository containing generated assets or vendored files can skew language byte percentages. ProfileScope reports raw byte counts and percentages transparently, then uses evidence-based AI evaluation to corroborate actual project usage rather than equating byte share with expertise.",
        ],
      },
    ],
  },
  {
    slug: "linkedin-pdf-import-vs-oauth-data-boundaries",
    title: "LinkedIn Profile Analysis: PDF Exports vs. Official OAuth Boundaries",
    description:
      "Understand why automated LinkedIn scraping is unreliable and how user-provided PDF exports and official OAuth protect privacy and data accuracy.",
    publishedAt: "2026-12-14",
    modifiedAt: "2026-12-20",
    author: "ProfileScope Engineering",
    readingTime: "5 min read",
    category: "Data Transparency",
    sections: [
      {
        heading: "Why a LinkedIn URL Alone Is Not Enough",
        paragraphs: [
          "LinkedIn restricts automated access to member profile pages. Pretending to extract a full career history from an arbitrary URL leads to brittle scrapers or fabricated placeholders.",
          "ProfileScope supports three transparent import paths: user-uploaded LinkedIn 'Save to PDF' exports, structured manual profile entry, and official LinkedIn OpenID Connect OAuth where configured.",
        ],
      },
      {
        heading: "Keeping User-Provided Data Editable",
        paragraphs: [
          "Every PDF import goes through an editable preview stage so users can review and correct extracted job titles, dates, education, and skills before generating an AI assessment or unified report.",
        ],
      },
    ],
  },
  {
    slug: "evidence-based-ai-technical-skills-assessment",
    title: "Evidence-Based AI Skills Assessment: Confidence Levels Explained",
    description:
      "How ProfileScope pairs Gemini structured outputs with explicit source attribution and confidence labels to prevent unsupported AI claims.",
    publishedAt: "2026-12-18",
    modifiedAt: "2026-12-22",
    author: "ProfileScope Engineering",
    readingTime: "4 min read",
    category: "AI Methodology",
    sections: [
      {
        heading: "Separating Facts from AI Interpretation",
        paragraphs: [
          "Generative AI is useful for synthesizing patterns across repositories and work history, but ungrounded summaries can overstate capabilities. ProfileScope enforces strict Zod schemas and requires every skill assessment to cite concrete evidence sources.",
          "Each skill is assigned an evidence label—Strong Evidence, Moderate Evidence, Limited Evidence, or Not Enough Evidence—alongside a High, Medium, or Low confidence rating.",
        ],
      },
      {
        heading: "Handling Missing Information Honestly",
        paragraphs: [
          "When GitHub repositories or LinkedIn employment dates are missing, ProfileScope explicitly lists those gaps under Sources & Limitations rather than inventing timelines or predicting job suitability.",
        ],
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
