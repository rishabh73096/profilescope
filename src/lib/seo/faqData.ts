export interface FaqItem {
  question: string;
  answer: string;
}

export const PROFILESCOPE_FAQS: FaqItem[] = [
  {
    question: "What does ProfileScope do?",
    answer:
      "ProfileScope turns public GitHub activity and user-provided LinkedIn career history into clear technical reports, PDF exports, and side-by-side profile comparisons.",
  },
  {
    question: "How does GitHub analysis work?",
    answer:
      "It reads public profile details, repositories, language byte counts, and recent public events through the official GitHub REST API.",
  },
  {
    question: "Can I analyze a LinkedIn profile from just a URL?",
    answer:
      "No. LinkedIn restricts automated access to profile URLs, so you import LinkedIn details via a LinkedIn PDF export, manual entry, or official OAuth.",
  },
  {
    question: "How does AI evaluate technical skills?",
    answer:
      "AI assessments cite actual repositories or job history and assign an evidence level (Strong, Moderate, Limited, or Not Enough Evidence) instead of treating stars or language percentages as skill scores.",
  },
  {
    question: "Does ProfileScope verify employment or guarantee hiring outcomes?",
    answer:
      "No. ProfileScope separates public API data, user-provided imports, and AI interpretation, and never fabricates missing dates or credentials.",
  },
  {
    question: "Can I export reports or compare two profiles?",
    answer:
      "Yes. You can export any unified report as a multi-page PDF and compare two GitHub or LinkedIn profiles side-by-side.",
  },
];
