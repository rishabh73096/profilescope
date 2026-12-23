import { z } from "zod";
const optionalTrimmedString = z
    .string()
    .trim()
    .transform((val) => (val.length > 0 ? val : null))
    .nullable()
    .optional();
const stringArraySchema = z
    .array(z.string().trim().min(1))
    .default([]);
export const linkedInExperienceSchema = z.object({
    jobTitle: optionalTrimmedString,
    companyName: optionalTrimmedString,
    employmentType: optionalTrimmedString,
    location: optionalTrimmedString,
    startDate: optionalTrimmedString,
    endDate: optionalTrimmedString,
    isCurrent: z.boolean().optional().default(false),
    description: optionalTrimmedString,
});
export const linkedInEducationSchema = z.object({
    institutionName: optionalTrimmedString,
    degree: optionalTrimmedString,
    fieldOfStudy: optionalTrimmedString,
    startYear: optionalTrimmedString,
    endYear: optionalTrimmedString,
    description: optionalTrimmedString,
});
export const linkedInCertificationSchema = z.object({
    name: optionalTrimmedString,
    issuingOrganization: optionalTrimmedString,
    issueDate: optionalTrimmedString,
    expirationDate: optionalTrimmedString,
    credentialUrl: optionalTrimmedString,
});
export const linkedInAdditionalInfoSchema = z.object({
    languages: stringArraySchema,
    volunteerExperience: stringArraySchema,
    projects: stringArraySchema,
    publications: stringArraySchema,
    courses: stringArraySchema,
    awards: stringArraySchema,
    recommendations: stringArraySchema,
});
export const normalizedLinkedInProfileSchema = z.object({
    basic: z.object({
        fullName: optionalTrimmedString.transform((v) => v ?? null),
        headline: optionalTrimmedString.transform((v) => v ?? null),
        profileUrl: optionalTrimmedString.transform((v) => v ?? null),
        profileImage: optionalTrimmedString.transform((v) => v ?? null),
        location: optionalTrimmedString.transform((v) => v ?? null),
        about: optionalTrimmedString.transform((v) => v ?? null),
        currentCompany: optionalTrimmedString.transform((v) => v ?? null),
        currentPosition: optionalTrimmedString.transform((v) => v ?? null),
    }),
    experience: z.array(linkedInExperienceSchema).default([]),
    education: z.array(linkedInEducationSchema).default([]),
    skills: stringArraySchema,
    certifications: z.array(linkedInCertificationSchema).default([]),
    additional: linkedInAdditionalInfoSchema.default({
        languages: [],
        volunteerExperience: [],
        projects: [],
        publications: [],
        courses: [],
        awards: [],
        recommendations: [],
    }),
    meta: z.object({
        source: z.enum(["linkedin_oauth", "pdf_upload", "manual_input"]),
        importedAt: z.string(),
        consentConfirmed: z.boolean(),
        warnings: z.array(z.string()).default([]),
    }),
});
export const manualLinkedInImportSchema = z.object({
    consent: z.literal(true, {
        errorMap: () => ({
            message: "User consent is required before importing LinkedIn profile data.",
        }),
    }),
    basic: z.object({
        fullName: optionalTrimmedString,
        headline: optionalTrimmedString,
        profileUrl: optionalTrimmedString,
        profileImage: optionalTrimmedString,
        location: optionalTrimmedString,
        about: optionalTrimmedString,
        currentCompany: optionalTrimmedString,
        currentPosition: optionalTrimmedString,
    }),
    experience: z.array(linkedInExperienceSchema).optional().default([]),
    education: z.array(linkedInEducationSchema).optional().default([]),
    skills: z.array(z.string().trim().min(1)).optional().default([]),
    certifications: z.array(linkedInCertificationSchema).optional().default([]),
    additional: linkedInAdditionalInfoSchema.optional(),
});
