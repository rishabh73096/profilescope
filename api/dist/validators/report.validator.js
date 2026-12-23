import { z } from "zod";
import { normalizedLinkedInProfileSchema } from "./linkedin.validator.js";
const PROFILE_ID_REGEX = /^[a-zA-Z0-9._-]{1,100}$/;
export const profileIdParamSchema = z.object({
    profileId: z
        .string()
        .trim()
        .min(1, "Profile ID is required.")
        .max(100, "Profile ID is too long.")
        .regex(PROFILE_ID_REGEX, "Invalid profile ID format. Only letters, numbers, dots, underscores, and hyphens are allowed."),
});
export const buildReportRequestSchema = z
    .object({
    profileId: z
        .string()
        .trim()
        .regex(PROFILE_ID_REGEX, "Invalid profile ID format."),
    github: z.any().nullable().optional(),
    linkedin: normalizedLinkedInProfileSchema.nullable().optional(),
    aiAnalysis: z.any().nullable().optional(),
})
    .refine((data) => Boolean(data.github || data.linkedin), {
    message: "At least one profile source (github or linkedin) is required to build a unified report.",
});
