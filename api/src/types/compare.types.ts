import type { AnalysisMode } from "./analysis.types.js";

export interface CompareProfileSummary {
  label: string;
  mode: AnalysisMode;
  githubAvailable: boolean;
  linkedinAvailable: boolean;
  fullName: string;
  avatarUrl: string | null;
  headline: string | null;
  currentRole: string | null;
  location: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  githubMetrics: {
    publicRepos: number;
    analyzedReposCount: number;
    totalStars: number;
    totalForks: number;
    followers: number;
    following: number;
    originalRepos: number;
    forkedRepos: number;
    recentEventsCount: number;
    topLanguages: { name: string; percentage: number }[];
  } | null;
  experience: {
    rolesCount: number;
    totalDurationLabel: string | null;
    roles: {
      title: string;
      organization: string;
      startDate: string | null;
      endDate: string | null;
    }[];
  };
  education: {
    institutionName: string | null;
    degree: string | null;
    fieldOfStudy: string | null;
  }[];
  certificationsCount: number;
  projects: {
    count: number;
    technologies: string[];
  };
}

export interface CompareSkillRow {
  skill: string;
  inA: boolean;
  inB: boolean;
  sourceA: string | null;
  sourceB: string | null;
}

export interface AiComparisonInsights {
  available: boolean;
  reason?: string;
  keySimilarities: string[];
  importantDifferences: string[];
  complementaryStrengths: string[];
  strongerEvidenceAreas: {
    area: string;
    profile: "Profile A" | "Profile B" | "Both";
    reasoning: string;
  }[];
  dataLimitations: string[];
}

export interface CompareProfilesResponse {
  comparedAt: string;
  cached: boolean;
  profileA: CompareProfileSummary;
  profileB: CompareProfileSummary;
  skillsComparison: {
    commonSkills: string[];
    uniqueToA: string[];
    uniqueToB: string[];
    rows: CompareSkillRow[];
  };
  githubComparison: {
    comparable: boolean;
    reason?: string;
  };
  aiComparison: AiComparisonInsights;
  sourcesAndLimitations: {
    sourcesA: string[];
    sourcesB: string[];
    missingA: string[];
    missingB: string[];
  };
}
