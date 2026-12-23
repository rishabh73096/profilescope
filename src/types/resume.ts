export interface ResumeSpellingFix {
  original: string;
  corrected: string;
  context: string;
  reason: string;
}

export interface ResumeSectionAudit {
  section: string;
  status: "Strong" | "Needs Improvement" | "Missing" | "Weak";
  score: number;
  issues: string[];
  fixes: string[];
}

export interface ResumeBulletRewrite {
  section: string;
  originalBullet: string;
  issue: string;
  improvedBullet: string;
}

export interface ResumeActionItem {
  priority: "High" | "Medium";
  task: string;
  expectedImpact: string;
}

export interface ResumeAnalysisResponse {
  overallVerdict: {
    overallScore: number;
    summary: string;
    targetRoleAlignment: string;
    strengths: string[];
    topThreeFixes: string[];
  };
  atsCheck: {
    atsScore: number;
    readabilitySummary: string;
    missingSections: string[];
    keywordGaps: string[];
    matchedKeywords: string[];
    formattingIssues: string[];
  };
  spellingAndGrammarFixes: ResumeSpellingFix[];
  sectionBySectionAudit: ResumeSectionAudit[];
  bulletRewrites: ResumeBulletRewrite[];
  skillsAndRoleOptimization: {
    wellSupportedSkills: string[];
    missingOrWeakRoleSkills: string[];
    skillsSectionRewrite: string;
    rolePositioningAdvice: string;
  };
  actionChecklist: ResumeActionItem[];
  limitations: string[];
  meta: {
    provider: string;
    model: string;
    analyzedAt: string;
    sourceType: "pdf" | "text";
    targetRole: string | null;
    extractedCharacterCount: number;
    authenticated: boolean;
    freeTrialRemaining: number;
  };
}

export interface ResumeQuotaStatus {
  authenticated: boolean;
  freeLimit: number;
  freeRemaining: number | null;
  requiresLogin: boolean;
}
