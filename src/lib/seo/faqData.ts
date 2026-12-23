export interface FaqItem {
  question: string;
  answer: string;
}

export const PROFILESCOPE_FAQS: FaqItem[] = [
  {
    question: "What is ProfileScope?",
    answer:
      "ProfileScope is an AI-powered professional profile intelligence platform that analyzes publicly accessible GitHub developer data and authorized or user-provided LinkedIn profile information to produce structured analytics, evidence-backed skill assessments, and unified reports.",
  },
  {
    question: "How does a GitHub profile analyzer work?",
    answer:
      "When you submit a public GitHub profile URL (github.com/username), ProfileScope retrieves public profile metadata, paginated repositories, language byte counts, and recent public events through the official GitHub REST API. It computes deterministic repository and language distributions without scraping.",
  },
  {
    question: "Can I analyze a LinkedIn profile?",
    answer:
      "Yes. Because LinkedIn restricts automated access to profile URLs, ProfileScope supports importing LinkedIn profiles through your LinkedIn PDF export, manual profile entry, or official LinkedIn OAuth where configured.",
  },
  {
    question: "What information can ProfileScope analyze?",
    answer:
      "ProfileScope analyzes GitHub profile metadata, original vs. forked repositories, stars, forks, programming language byte counts, recent public events, and LinkedIn work experience, education, skills, certifications, and projects when provided.",
  },
  {
    question: "How does AI evaluate technical skills?",
    answer:
      "ProfileScope's AI engine evaluates technical skills using structured evidence from repositories, topics, descriptions, and employment history, assigning evidence-level labels (Strong, Moderate, Limited, or Not Enough Evidence) rather than treating language percentages or star counts as proof of expertise.",
  },
  {
    question: "Can I compare two developer profiles?",
    answer:
      "Yes. The Profile Comparison workspace lets you compare two GitHub profiles, two imported LinkedIn profiles, or a GitHub profile against a LinkedIn profile side-by-side across skills, repositories, experience, and evidence-backed similarities without declaring an arbitrary overall winner.",
  },
  {
    question: "Can I export a professional profile report?",
    answer:
      "Yes. Unified reports can be exported as multi-page PDF documents formatted with executive summaries, skill assessments, GitHub language charts, project portfolios, experience timelines, and source disclosures.",
  },
  {
    question: "Is LinkedIn profile information always available?",
    answer:
      "No. A LinkedIn URL alone does not grant access to complete profile data. Full LinkedIn history requires either user-provided PDF/manual imports or approved LinkedIn Developer API access.",
  },
  {
    question: "Does ProfileScope verify professional experience?",
    answer:
      "No. ProfileScope distinguishes between retrieved GitHub public API records, user-provided LinkedIn data, and AI-generated interpretations. AI assessments and self-listed credentials are not independently verified employment checks, and ProfileScope does not guarantee employment outcomes.",
  },
  {
    question: "How is personal information handled?",
    answer:
      "ProfileScope processes only permitted public GitHub data and user-consented LinkedIn imports. Missing fields are never fabricated, and saved profiles, reports, and comparisons belong strictly to the authenticated account.",
  },
];
