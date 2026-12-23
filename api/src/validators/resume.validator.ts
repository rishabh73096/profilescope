import { z } from "zod";

export const resumeAnalyzeBodySchema = z.object({
  resumeText: z.string().trim().max(40000).optional(),
  targetRole: z.string().trim().max(120).optional(),
  experienceLevel: z.string().trim().max(80).optional(),
  jobDescription: z.string().trim().max(15000).optional(),
  consentConfirmed: z
    .union([z.boolean(), z.string()])
    .transform((v) => v === true || v === "true")
    .refine((v) => v === true, {
      message: "Please confirm consent before analyzing your resume.",
    }),
});

export const resumeAiOutputSchema = z.object({
  overallVerdict: z.object({
    overallScore: z.number().min(0).max(100).default(70),
    summary: z.string().min(1),
    targetRoleAlignment: z.string().min(1),
    strengths: z.array(z.string()).default([]),
    topThreeFixes: z.array(z.string()).default([]),
  }),
  atsCheck: z.object({
    atsScore: z.number().min(0).max(100).default(70),
    readabilitySummary: z.string().min(1),
    missingSections: z.array(z.string()).default([]),
    keywordGaps: z.array(z.string()).default([]),
    matchedKeywords: z.array(z.string()).default([]),
    formattingIssues: z.array(z.string()).default([]),
  }),
  spellingAndGrammarFixes: z
    .array(
      z.object({
        original: z.string().min(1),
        corrected: z.string().min(1),
        context: z.string().default(""),
        reason: z.string().default(""),
      }),
    )
    .default([]),
  sectionBySectionAudit: z
    .array(
      z.object({
        section: z.string().min(1),
        status: z.enum(["Strong", "Needs Improvement", "Missing", "Weak"]),
        score: z.number().min(0).max(100).default(65),
        issues: z.array(z.string()).default([]),
        fixes: z.array(z.string()).default([]),
      }),
    )
    .default([]),
  bulletRewrites: z
    .array(
      z.object({
        section: z.string().min(1),
        originalBullet: z.string().min(1),
        issue: z.string().min(1),
        improvedBullet: z.string().min(1),
      }),
    )
    .default([]),
  skillsAndRoleOptimization: z.object({
    wellSupportedSkills: z.array(z.string()).default([]),
    missingOrWeakRoleSkills: z.array(z.string()).default([]),
    skillsSectionRewrite: z.string().default(""),
    rolePositioningAdvice: z.string().default(""),
  }),
  actionChecklist: z
    .array(
      z.object({
        priority: z.enum(["High", "Medium"]),
        task: z.string().min(1),
        expectedImpact: z.string().min(1),
      }),
    )
    .default([]),
  limitations: z.array(z.string()).default([]),
});
