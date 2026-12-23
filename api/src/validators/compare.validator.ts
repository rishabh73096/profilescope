import { z } from "zod";
import { normalizedLinkedInProfileSchema } from "./linkedin.validator.js";

export const compareProfileInputSchema = z.object({
  platform: z.enum(["github", "linkedin", "combined"]),
  url: z.string().trim().optional(),
  username: z.string().trim().optional(),
  githubData: z.any().nullable().optional(),
  linkedinData: normalizedLinkedInProfileSchema.nullable().optional(),
});

export const compareProfilesRequestSchema = z.object({
  profileA: compareProfileInputSchema,
  profileB: compareProfileInputSchema,
  includeAi: z.boolean().optional().default(true),
});

export const aiComparisonOutputSchema = z.object({
  keySimilarities: z.array(z.string()).default([]),
  importantDifferences: z.array(z.string()).default([]),
  complementaryStrengths: z.array(z.string()).default([]),
  strongerEvidenceAreas: z
    .array(
      z.object({
        area: z.string().min(1),
        profile: z.enum(["Profile A", "Profile B", "Both"]),
        reasoning: z.string().min(1),
      }),
    )
    .default([]),
  dataLimitations: z.array(z.string()).default([]),
});

export type CompareProfileInput = z.infer<typeof compareProfileInputSchema>;
export type CompareProfilesRequest = z.infer<typeof compareProfilesRequestSchema>;
