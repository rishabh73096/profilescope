import { z } from "zod";
import { normalizedLinkedInProfileSchema } from "./linkedin.validator.js";
const githubProfileInputSchema = z.object({
    profile: z.object({
        username: z.string().min(1),
        name: z.string().nullable(),
        bio: z.string().nullable(),
        company: z.string().nullable(),
        location: z.string().nullable(),
        website: z.string().nullable().optional(),
        followers: z.number(),
        following: z.number(),
        publicRepos: z.number(),
    }),
    repositories: z
        .array(z.object({
        name: z.string(),
        description: z.string().nullable(),
        htmlUrl: z.string().optional(),
        language: z.string().nullable(),
        stargazersCount: z.number(),
        forksCount: z.number(),
        topics: z.array(z.string()).optional().default([]),
        fork: z.boolean(),
        archived: z.boolean(),
        updatedAt: z.string(),
    }))
        .default([]),
    languages: z
        .object({
        totalBytes: z.record(z.string(), z.number()).default({}),
    })
        .default({ totalBytes: {} }),
    recentEvents: z
        .array(z.object({
        type: z.string(),
        repoName: z.string(),
        createdAt: z.string(),
    }))
        .optional()
        .default([]),
});
export const analysisRequestSchema = z
    .object({
    github: githubProfileInputSchema.nullable().optional(),
    linkedin: normalizedLinkedInProfileSchema.nullable().optional(),
    options: z
        .object({
        refresh: z.boolean().optional().default(false),
    })
        .optional()
        .default({ refresh: false }),
})
    .refine((data) => Boolean(data.github || data.linkedin), {
    message: "At least one profile source (github or linkedin) is required for analysis.",
});
export const skillCategoryEnum = z.enum([
    "Programming Languages",
    "Frontend Development",
    "Backend Development",
    "Databases",
    "Frameworks and Libraries",
    "Cloud and DevOps",
    "AI and Machine Learning",
    "Tools and Technologies",
]);
export const skillAssessmentEnum = z.enum([
    "Strong Evidence",
    "Moderate Evidence",
    "Limited Evidence",
    "Not Enough Evidence",
]);
export const confidenceLevelEnum = z.enum(["High", "Medium", "Low"]);
export const aiAnalysisOutputSchema = z.object({
    overview: z.object({
        summary: z.string().min(1),
        professionalPositioning: z.string().min(1),
        mainTechnicalFocus: z.string().min(1),
        experienceOverview: z.string().min(1),
        developerProfileOverview: z.string().min(1),
        primaryFocus: z.array(z.string()).default([]),
    }),
    skillsAssessment: z
        .array(z.object({
        name: z.string().min(1),
        category: skillCategoryEnum,
        assessment: skillAssessmentEnum,
        confidence: confidenceLevelEnum,
        evidenceSources: z.array(z.string()).default([]),
        evidence: z.array(z.string()).default([]),
        reasoning: z.string().min(1),
    }))
        .default([]),
    projectAnalysis: z
        .array(z.object({
        name: z.string().min(1),
        source: z.enum(["github", "linkedin"]),
        overview: z.string().min(1),
        technologiesUsed: z.array(z.string()).default([]),
        mainFunctionality: z.string().min(1),
        technicalComplexity: z.string().min(1),
        developmentPatterns: z.array(z.string()).default([]),
        potentialChallenges: z.array(z.string()).default([]),
        evidence: z.array(z.string()).default([]),
        metadataOnlyNote: z.string().min(1),
    }))
        .default([]),
    experienceAnalysis: z.object({
        summary: z.string().min(1),
        careerProgression: z.array(z.string()).default([]),
        roleTransitions: z.array(z.string()).default([]),
        technologiesByRole: z
            .array(z.object({
            role: z.string().min(1),
            company: z.string().nullable(),
            technologies: z.array(z.string()).default([]),
        }))
            .default([]),
        demonstratedResponsibilities: z.array(z.string()).default([]),
        evidenceBackedAchievements: z.array(z.string()).default([]),
    }),
    strengths: z
        .array(z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        evidence: z.array(z.string()).default([]),
    }))
        .default([]),
    improvementAreas: z
        .array(z.object({
        area: z.string().min(1),
        reasoning: z.string().min(1),
        suggestedAction: z.string().min(1),
    }))
        .default([]),
    careerInsights: z.object({
        suggestedRoles: z.array(z.string()).default([]),
        technicalDirections: z.array(z.string()).default([]),
        recommendedSkills: z.array(z.string()).default([]),
        projectIdeas: z.array(z.string()).default([]),
        nextLearningSteps: z.array(z.string()).default([]),
    }),
    limitations: z.array(z.string()).default([]),
});
