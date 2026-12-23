import { z } from "zod";
export declare const analysisRequestSchema: z.ZodEffects<z.ZodObject<{
    github: z.ZodOptional<z.ZodNullable<z.ZodObject<{
        profile: z.ZodObject<{
            username: z.ZodString;
            name: z.ZodNullable<z.ZodString>;
            bio: z.ZodNullable<z.ZodString>;
            company: z.ZodNullable<z.ZodString>;
            location: z.ZodNullable<z.ZodString>;
            website: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            followers: z.ZodNumber;
            following: z.ZodNumber;
            publicRepos: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            location: string | null;
            name: string | null;
            username: string;
            bio: string | null;
            company: string | null;
            followers: number;
            following: number;
            publicRepos: number;
            website?: string | null | undefined;
        }, {
            location: string | null;
            name: string | null;
            username: string;
            bio: string | null;
            company: string | null;
            followers: number;
            following: number;
            publicRepos: number;
            website?: string | null | undefined;
        }>;
        repositories: z.ZodDefault<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            description: z.ZodNullable<z.ZodString>;
            htmlUrl: z.ZodOptional<z.ZodString>;
            language: z.ZodNullable<z.ZodString>;
            stargazersCount: z.ZodNumber;
            forksCount: z.ZodNumber;
            topics: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
            fork: z.ZodBoolean;
            archived: z.ZodBoolean;
            updatedAt: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            description: string | null;
            name: string;
            language: string | null;
            stargazersCount: number;
            forksCount: number;
            topics: string[];
            fork: boolean;
            archived: boolean;
            updatedAt: string;
            htmlUrl?: string | undefined;
        }, {
            description: string | null;
            name: string;
            language: string | null;
            stargazersCount: number;
            forksCount: number;
            fork: boolean;
            archived: boolean;
            updatedAt: string;
            htmlUrl?: string | undefined;
            topics?: string[] | undefined;
        }>, "many">>;
        languages: z.ZodDefault<z.ZodObject<{
            totalBytes: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodNumber>>;
        }, "strip", z.ZodTypeAny, {
            totalBytes: Record<string, number>;
        }, {
            totalBytes?: Record<string, number> | undefined;
        }>>;
        recentEvents: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodObject<{
            type: z.ZodString;
            repoName: z.ZodString;
            createdAt: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            type: string;
            repoName: string;
            createdAt: string;
        }, {
            type: string;
            repoName: string;
            createdAt: string;
        }>, "many">>>;
    }, "strip", z.ZodTypeAny, {
        languages: {
            totalBytes: Record<string, number>;
        };
        profile: {
            location: string | null;
            name: string | null;
            username: string;
            bio: string | null;
            company: string | null;
            followers: number;
            following: number;
            publicRepos: number;
            website?: string | null | undefined;
        };
        repositories: {
            description: string | null;
            name: string;
            language: string | null;
            stargazersCount: number;
            forksCount: number;
            topics: string[];
            fork: boolean;
            archived: boolean;
            updatedAt: string;
            htmlUrl?: string | undefined;
        }[];
        recentEvents: {
            type: string;
            repoName: string;
            createdAt: string;
        }[];
    }, {
        profile: {
            location: string | null;
            name: string | null;
            username: string;
            bio: string | null;
            company: string | null;
            followers: number;
            following: number;
            publicRepos: number;
            website?: string | null | undefined;
        };
        languages?: {
            totalBytes?: Record<string, number> | undefined;
        } | undefined;
        repositories?: {
            description: string | null;
            name: string;
            language: string | null;
            stargazersCount: number;
            forksCount: number;
            fork: boolean;
            archived: boolean;
            updatedAt: string;
            htmlUrl?: string | undefined;
            topics?: string[] | undefined;
        }[] | undefined;
        recentEvents?: {
            type: string;
            repoName: string;
            createdAt: string;
        }[] | undefined;
    }>>>;
    linkedin: z.ZodOptional<z.ZodNullable<z.ZodObject<{
        basic: z.ZodObject<{
            fullName: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>, string | null, string | null | undefined>;
            headline: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>, string | null, string | null | undefined>;
            profileUrl: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>, string | null, string | null | undefined>;
            profileImage: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>, string | null, string | null | undefined>;
            location: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>, string | null, string | null | undefined>;
            about: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>, string | null, string | null | undefined>;
            currentCompany: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>, string | null, string | null | undefined>;
            currentPosition: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>, string | null, string | null | undefined>;
        }, "strip", z.ZodTypeAny, {
            location: string | null;
            fullName: string | null;
            headline: string | null;
            profileUrl: string | null;
            profileImage: string | null;
            about: string | null;
            currentCompany: string | null;
            currentPosition: string | null;
        }, {
            location?: string | null | undefined;
            fullName?: string | null | undefined;
            headline?: string | null | undefined;
            profileUrl?: string | null | undefined;
            profileImage?: string | null | undefined;
            about?: string | null | undefined;
            currentCompany?: string | null | undefined;
            currentPosition?: string | null | undefined;
        }>;
        experience: z.ZodDefault<z.ZodArray<z.ZodObject<{
            jobTitle: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            companyName: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            employmentType: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            location: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            startDate: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            endDate: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            isCurrent: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
            description: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
        }, "strip", z.ZodTypeAny, {
            isCurrent: boolean;
            jobTitle?: string | null | undefined;
            companyName?: string | null | undefined;
            employmentType?: string | null | undefined;
            location?: string | null | undefined;
            startDate?: string | null | undefined;
            endDate?: string | null | undefined;
            description?: string | null | undefined;
        }, {
            jobTitle?: string | null | undefined;
            companyName?: string | null | undefined;
            employmentType?: string | null | undefined;
            location?: string | null | undefined;
            startDate?: string | null | undefined;
            endDate?: string | null | undefined;
            isCurrent?: boolean | undefined;
            description?: string | null | undefined;
        }>, "many">>;
        education: z.ZodDefault<z.ZodArray<z.ZodObject<{
            institutionName: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            degree: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            fieldOfStudy: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            startYear: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            endYear: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            description: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
        }, "strip", z.ZodTypeAny, {
            description?: string | null | undefined;
            institutionName?: string | null | undefined;
            degree?: string | null | undefined;
            fieldOfStudy?: string | null | undefined;
            startYear?: string | null | undefined;
            endYear?: string | null | undefined;
        }, {
            description?: string | null | undefined;
            institutionName?: string | null | undefined;
            degree?: string | null | undefined;
            fieldOfStudy?: string | null | undefined;
            startYear?: string | null | undefined;
            endYear?: string | null | undefined;
        }>, "many">>;
        skills: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        certifications: z.ZodDefault<z.ZodArray<z.ZodObject<{
            name: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            issuingOrganization: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            issueDate: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            expirationDate: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
            credentialUrl: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
        }, "strip", z.ZodTypeAny, {
            name?: string | null | undefined;
            issuingOrganization?: string | null | undefined;
            issueDate?: string | null | undefined;
            expirationDate?: string | null | undefined;
            credentialUrl?: string | null | undefined;
        }, {
            name?: string | null | undefined;
            issuingOrganization?: string | null | undefined;
            issueDate?: string | null | undefined;
            expirationDate?: string | null | undefined;
            credentialUrl?: string | null | undefined;
        }>, "many">>;
        additional: z.ZodDefault<z.ZodObject<{
            languages: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            volunteerExperience: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            projects: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            publications: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            courses: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            awards: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            recommendations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        }, "strip", z.ZodTypeAny, {
            languages: string[];
            volunteerExperience: string[];
            projects: string[];
            publications: string[];
            courses: string[];
            awards: string[];
            recommendations: string[];
        }, {
            languages?: string[] | undefined;
            volunteerExperience?: string[] | undefined;
            projects?: string[] | undefined;
            publications?: string[] | undefined;
            courses?: string[] | undefined;
            awards?: string[] | undefined;
            recommendations?: string[] | undefined;
        }>>;
        meta: z.ZodObject<{
            source: z.ZodEnum<["linkedin_oauth", "pdf_upload", "manual_input"]>;
            importedAt: z.ZodString;
            consentConfirmed: z.ZodBoolean;
            warnings: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        }, "strip", z.ZodTypeAny, {
            source: "linkedin_oauth" | "pdf_upload" | "manual_input";
            importedAt: string;
            consentConfirmed: boolean;
            warnings: string[];
        }, {
            source: "linkedin_oauth" | "pdf_upload" | "manual_input";
            importedAt: string;
            consentConfirmed: boolean;
            warnings?: string[] | undefined;
        }>;
    }, "strip", z.ZodTypeAny, {
        basic: {
            location: string | null;
            fullName: string | null;
            headline: string | null;
            profileUrl: string | null;
            profileImage: string | null;
            about: string | null;
            currentCompany: string | null;
            currentPosition: string | null;
        };
        experience: {
            isCurrent: boolean;
            jobTitle?: string | null | undefined;
            companyName?: string | null | undefined;
            employmentType?: string | null | undefined;
            location?: string | null | undefined;
            startDate?: string | null | undefined;
            endDate?: string | null | undefined;
            description?: string | null | undefined;
        }[];
        education: {
            description?: string | null | undefined;
            institutionName?: string | null | undefined;
            degree?: string | null | undefined;
            fieldOfStudy?: string | null | undefined;
            startYear?: string | null | undefined;
            endYear?: string | null | undefined;
        }[];
        skills: string[];
        certifications: {
            name?: string | null | undefined;
            issuingOrganization?: string | null | undefined;
            issueDate?: string | null | undefined;
            expirationDate?: string | null | undefined;
            credentialUrl?: string | null | undefined;
        }[];
        additional: {
            languages: string[];
            volunteerExperience: string[];
            projects: string[];
            publications: string[];
            courses: string[];
            awards: string[];
            recommendations: string[];
        };
        meta: {
            source: "linkedin_oauth" | "pdf_upload" | "manual_input";
            importedAt: string;
            consentConfirmed: boolean;
            warnings: string[];
        };
    }, {
        basic: {
            location?: string | null | undefined;
            fullName?: string | null | undefined;
            headline?: string | null | undefined;
            profileUrl?: string | null | undefined;
            profileImage?: string | null | undefined;
            about?: string | null | undefined;
            currentCompany?: string | null | undefined;
            currentPosition?: string | null | undefined;
        };
        meta: {
            source: "linkedin_oauth" | "pdf_upload" | "manual_input";
            importedAt: string;
            consentConfirmed: boolean;
            warnings?: string[] | undefined;
        };
        experience?: {
            jobTitle?: string | null | undefined;
            companyName?: string | null | undefined;
            employmentType?: string | null | undefined;
            location?: string | null | undefined;
            startDate?: string | null | undefined;
            endDate?: string | null | undefined;
            isCurrent?: boolean | undefined;
            description?: string | null | undefined;
        }[] | undefined;
        education?: {
            description?: string | null | undefined;
            institutionName?: string | null | undefined;
            degree?: string | null | undefined;
            fieldOfStudy?: string | null | undefined;
            startYear?: string | null | undefined;
            endYear?: string | null | undefined;
        }[] | undefined;
        skills?: string[] | undefined;
        certifications?: {
            name?: string | null | undefined;
            issuingOrganization?: string | null | undefined;
            issueDate?: string | null | undefined;
            expirationDate?: string | null | undefined;
            credentialUrl?: string | null | undefined;
        }[] | undefined;
        additional?: {
            languages?: string[] | undefined;
            volunteerExperience?: string[] | undefined;
            projects?: string[] | undefined;
            publications?: string[] | undefined;
            courses?: string[] | undefined;
            awards?: string[] | undefined;
            recommendations?: string[] | undefined;
        } | undefined;
    }>>>;
    options: z.ZodDefault<z.ZodOptional<z.ZodObject<{
        refresh: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    }, "strip", z.ZodTypeAny, {
        refresh: boolean;
    }, {
        refresh?: boolean | undefined;
    }>>>;
}, "strip", z.ZodTypeAny, {
    options: {
        refresh: boolean;
    };
    github?: {
        languages: {
            totalBytes: Record<string, number>;
        };
        profile: {
            location: string | null;
            name: string | null;
            username: string;
            bio: string | null;
            company: string | null;
            followers: number;
            following: number;
            publicRepos: number;
            website?: string | null | undefined;
        };
        repositories: {
            description: string | null;
            name: string;
            language: string | null;
            stargazersCount: number;
            forksCount: number;
            topics: string[];
            fork: boolean;
            archived: boolean;
            updatedAt: string;
            htmlUrl?: string | undefined;
        }[];
        recentEvents: {
            type: string;
            repoName: string;
            createdAt: string;
        }[];
    } | null | undefined;
    linkedin?: {
        basic: {
            location: string | null;
            fullName: string | null;
            headline: string | null;
            profileUrl: string | null;
            profileImage: string | null;
            about: string | null;
            currentCompany: string | null;
            currentPosition: string | null;
        };
        experience: {
            isCurrent: boolean;
            jobTitle?: string | null | undefined;
            companyName?: string | null | undefined;
            employmentType?: string | null | undefined;
            location?: string | null | undefined;
            startDate?: string | null | undefined;
            endDate?: string | null | undefined;
            description?: string | null | undefined;
        }[];
        education: {
            description?: string | null | undefined;
            institutionName?: string | null | undefined;
            degree?: string | null | undefined;
            fieldOfStudy?: string | null | undefined;
            startYear?: string | null | undefined;
            endYear?: string | null | undefined;
        }[];
        skills: string[];
        certifications: {
            name?: string | null | undefined;
            issuingOrganization?: string | null | undefined;
            issueDate?: string | null | undefined;
            expirationDate?: string | null | undefined;
            credentialUrl?: string | null | undefined;
        }[];
        additional: {
            languages: string[];
            volunteerExperience: string[];
            projects: string[];
            publications: string[];
            courses: string[];
            awards: string[];
            recommendations: string[];
        };
        meta: {
            source: "linkedin_oauth" | "pdf_upload" | "manual_input";
            importedAt: string;
            consentConfirmed: boolean;
            warnings: string[];
        };
    } | null | undefined;
}, {
    github?: {
        profile: {
            location: string | null;
            name: string | null;
            username: string;
            bio: string | null;
            company: string | null;
            followers: number;
            following: number;
            publicRepos: number;
            website?: string | null | undefined;
        };
        languages?: {
            totalBytes?: Record<string, number> | undefined;
        } | undefined;
        repositories?: {
            description: string | null;
            name: string;
            language: string | null;
            stargazersCount: number;
            forksCount: number;
            fork: boolean;
            archived: boolean;
            updatedAt: string;
            htmlUrl?: string | undefined;
            topics?: string[] | undefined;
        }[] | undefined;
        recentEvents?: {
            type: string;
            repoName: string;
            createdAt: string;
        }[] | undefined;
    } | null | undefined;
    linkedin?: {
        basic: {
            location?: string | null | undefined;
            fullName?: string | null | undefined;
            headline?: string | null | undefined;
            profileUrl?: string | null | undefined;
            profileImage?: string | null | undefined;
            about?: string | null | undefined;
            currentCompany?: string | null | undefined;
            currentPosition?: string | null | undefined;
        };
        meta: {
            source: "linkedin_oauth" | "pdf_upload" | "manual_input";
            importedAt: string;
            consentConfirmed: boolean;
            warnings?: string[] | undefined;
        };
        experience?: {
            jobTitle?: string | null | undefined;
            companyName?: string | null | undefined;
            employmentType?: string | null | undefined;
            location?: string | null | undefined;
            startDate?: string | null | undefined;
            endDate?: string | null | undefined;
            isCurrent?: boolean | undefined;
            description?: string | null | undefined;
        }[] | undefined;
        education?: {
            description?: string | null | undefined;
            institutionName?: string | null | undefined;
            degree?: string | null | undefined;
            fieldOfStudy?: string | null | undefined;
            startYear?: string | null | undefined;
            endYear?: string | null | undefined;
        }[] | undefined;
        skills?: string[] | undefined;
        certifications?: {
            name?: string | null | undefined;
            issuingOrganization?: string | null | undefined;
            issueDate?: string | null | undefined;
            expirationDate?: string | null | undefined;
            credentialUrl?: string | null | undefined;
        }[] | undefined;
        additional?: {
            languages?: string[] | undefined;
            volunteerExperience?: string[] | undefined;
            projects?: string[] | undefined;
            publications?: string[] | undefined;
            courses?: string[] | undefined;
            awards?: string[] | undefined;
            recommendations?: string[] | undefined;
        } | undefined;
    } | null | undefined;
    options?: {
        refresh?: boolean | undefined;
    } | undefined;
}>, {
    options: {
        refresh: boolean;
    };
    github?: {
        languages: {
            totalBytes: Record<string, number>;
        };
        profile: {
            location: string | null;
            name: string | null;
            username: string;
            bio: string | null;
            company: string | null;
            followers: number;
            following: number;
            publicRepos: number;
            website?: string | null | undefined;
        };
        repositories: {
            description: string | null;
            name: string;
            language: string | null;
            stargazersCount: number;
            forksCount: number;
            topics: string[];
            fork: boolean;
            archived: boolean;
            updatedAt: string;
            htmlUrl?: string | undefined;
        }[];
        recentEvents: {
            type: string;
            repoName: string;
            createdAt: string;
        }[];
    } | null | undefined;
    linkedin?: {
        basic: {
            location: string | null;
            fullName: string | null;
            headline: string | null;
            profileUrl: string | null;
            profileImage: string | null;
            about: string | null;
            currentCompany: string | null;
            currentPosition: string | null;
        };
        experience: {
            isCurrent: boolean;
            jobTitle?: string | null | undefined;
            companyName?: string | null | undefined;
            employmentType?: string | null | undefined;
            location?: string | null | undefined;
            startDate?: string | null | undefined;
            endDate?: string | null | undefined;
            description?: string | null | undefined;
        }[];
        education: {
            description?: string | null | undefined;
            institutionName?: string | null | undefined;
            degree?: string | null | undefined;
            fieldOfStudy?: string | null | undefined;
            startYear?: string | null | undefined;
            endYear?: string | null | undefined;
        }[];
        skills: string[];
        certifications: {
            name?: string | null | undefined;
            issuingOrganization?: string | null | undefined;
            issueDate?: string | null | undefined;
            expirationDate?: string | null | undefined;
            credentialUrl?: string | null | undefined;
        }[];
        additional: {
            languages: string[];
            volunteerExperience: string[];
            projects: string[];
            publications: string[];
            courses: string[];
            awards: string[];
            recommendations: string[];
        };
        meta: {
            source: "linkedin_oauth" | "pdf_upload" | "manual_input";
            importedAt: string;
            consentConfirmed: boolean;
            warnings: string[];
        };
    } | null | undefined;
}, {
    github?: {
        profile: {
            location: string | null;
            name: string | null;
            username: string;
            bio: string | null;
            company: string | null;
            followers: number;
            following: number;
            publicRepos: number;
            website?: string | null | undefined;
        };
        languages?: {
            totalBytes?: Record<string, number> | undefined;
        } | undefined;
        repositories?: {
            description: string | null;
            name: string;
            language: string | null;
            stargazersCount: number;
            forksCount: number;
            fork: boolean;
            archived: boolean;
            updatedAt: string;
            htmlUrl?: string | undefined;
            topics?: string[] | undefined;
        }[] | undefined;
        recentEvents?: {
            type: string;
            repoName: string;
            createdAt: string;
        }[] | undefined;
    } | null | undefined;
    linkedin?: {
        basic: {
            location?: string | null | undefined;
            fullName?: string | null | undefined;
            headline?: string | null | undefined;
            profileUrl?: string | null | undefined;
            profileImage?: string | null | undefined;
            about?: string | null | undefined;
            currentCompany?: string | null | undefined;
            currentPosition?: string | null | undefined;
        };
        meta: {
            source: "linkedin_oauth" | "pdf_upload" | "manual_input";
            importedAt: string;
            consentConfirmed: boolean;
            warnings?: string[] | undefined;
        };
        experience?: {
            jobTitle?: string | null | undefined;
            companyName?: string | null | undefined;
            employmentType?: string | null | undefined;
            location?: string | null | undefined;
            startDate?: string | null | undefined;
            endDate?: string | null | undefined;
            isCurrent?: boolean | undefined;
            description?: string | null | undefined;
        }[] | undefined;
        education?: {
            description?: string | null | undefined;
            institutionName?: string | null | undefined;
            degree?: string | null | undefined;
            fieldOfStudy?: string | null | undefined;
            startYear?: string | null | undefined;
            endYear?: string | null | undefined;
        }[] | undefined;
        skills?: string[] | undefined;
        certifications?: {
            name?: string | null | undefined;
            issuingOrganization?: string | null | undefined;
            issueDate?: string | null | undefined;
            expirationDate?: string | null | undefined;
            credentialUrl?: string | null | undefined;
        }[] | undefined;
        additional?: {
            languages?: string[] | undefined;
            volunteerExperience?: string[] | undefined;
            projects?: string[] | undefined;
            publications?: string[] | undefined;
            courses?: string[] | undefined;
            awards?: string[] | undefined;
            recommendations?: string[] | undefined;
        } | undefined;
    } | null | undefined;
    options?: {
        refresh?: boolean | undefined;
    } | undefined;
}>;
export declare const skillCategoryEnum: z.ZodEnum<["Programming Languages", "Frontend Development", "Backend Development", "Databases", "Frameworks and Libraries", "Cloud and DevOps", "AI and Machine Learning", "Tools and Technologies"]>;
export declare const skillAssessmentEnum: z.ZodEnum<["Strong Evidence", "Moderate Evidence", "Limited Evidence", "Not Enough Evidence"]>;
export declare const confidenceLevelEnum: z.ZodEnum<["High", "Medium", "Low"]>;
export declare const aiAnalysisOutputSchema: z.ZodObject<{
    overview: z.ZodObject<{
        summary: z.ZodString;
        professionalPositioning: z.ZodString;
        mainTechnicalFocus: z.ZodString;
        experienceOverview: z.ZodString;
        developerProfileOverview: z.ZodString;
        primaryFocus: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        summary: string;
        professionalPositioning: string;
        mainTechnicalFocus: string;
        experienceOverview: string;
        developerProfileOverview: string;
        primaryFocus: string[];
    }, {
        summary: string;
        professionalPositioning: string;
        mainTechnicalFocus: string;
        experienceOverview: string;
        developerProfileOverview: string;
        primaryFocus?: string[] | undefined;
    }>;
    skillsAssessment: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        category: z.ZodEnum<["Programming Languages", "Frontend Development", "Backend Development", "Databases", "Frameworks and Libraries", "Cloud and DevOps", "AI and Machine Learning", "Tools and Technologies"]>;
        assessment: z.ZodEnum<["Strong Evidence", "Moderate Evidence", "Limited Evidence", "Not Enough Evidence"]>;
        confidence: z.ZodEnum<["High", "Medium", "Low"]>;
        evidenceSources: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        evidence: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        reasoning: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        name: string;
        category: "Programming Languages" | "Frontend Development" | "Backend Development" | "Databases" | "Frameworks and Libraries" | "Cloud and DevOps" | "AI and Machine Learning" | "Tools and Technologies";
        assessment: "Strong Evidence" | "Moderate Evidence" | "Limited Evidence" | "Not Enough Evidence";
        confidence: "High" | "Medium" | "Low";
        evidenceSources: string[];
        evidence: string[];
        reasoning: string;
    }, {
        name: string;
        category: "Programming Languages" | "Frontend Development" | "Backend Development" | "Databases" | "Frameworks and Libraries" | "Cloud and DevOps" | "AI and Machine Learning" | "Tools and Technologies";
        assessment: "Strong Evidence" | "Moderate Evidence" | "Limited Evidence" | "Not Enough Evidence";
        confidence: "High" | "Medium" | "Low";
        reasoning: string;
        evidenceSources?: string[] | undefined;
        evidence?: string[] | undefined;
    }>, "many">>;
    projectAnalysis: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        source: z.ZodEnum<["github", "linkedin"]>;
        overview: z.ZodString;
        technologiesUsed: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        mainFunctionality: z.ZodString;
        technicalComplexity: z.ZodString;
        developmentPatterns: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        potentialChallenges: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        evidence: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        metadataOnlyNote: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        name: string;
        source: "github" | "linkedin";
        overview: string;
        evidence: string[];
        technologiesUsed: string[];
        mainFunctionality: string;
        technicalComplexity: string;
        developmentPatterns: string[];
        potentialChallenges: string[];
        metadataOnlyNote: string;
    }, {
        name: string;
        source: "github" | "linkedin";
        overview: string;
        mainFunctionality: string;
        technicalComplexity: string;
        metadataOnlyNote: string;
        evidence?: string[] | undefined;
        technologiesUsed?: string[] | undefined;
        developmentPatterns?: string[] | undefined;
        potentialChallenges?: string[] | undefined;
    }>, "many">>;
    experienceAnalysis: z.ZodObject<{
        summary: z.ZodString;
        careerProgression: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        roleTransitions: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        technologiesByRole: z.ZodDefault<z.ZodArray<z.ZodObject<{
            role: z.ZodString;
            company: z.ZodNullable<z.ZodString>;
            technologies: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        }, "strip", z.ZodTypeAny, {
            company: string | null;
            role: string;
            technologies: string[];
        }, {
            company: string | null;
            role: string;
            technologies?: string[] | undefined;
        }>, "many">>;
        demonstratedResponsibilities: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        evidenceBackedAchievements: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        summary: string;
        careerProgression: string[];
        roleTransitions: string[];
        technologiesByRole: {
            company: string | null;
            role: string;
            technologies: string[];
        }[];
        demonstratedResponsibilities: string[];
        evidenceBackedAchievements: string[];
    }, {
        summary: string;
        careerProgression?: string[] | undefined;
        roleTransitions?: string[] | undefined;
        technologiesByRole?: {
            company: string | null;
            role: string;
            technologies?: string[] | undefined;
        }[] | undefined;
        demonstratedResponsibilities?: string[] | undefined;
        evidenceBackedAchievements?: string[] | undefined;
    }>;
    strengths: z.ZodDefault<z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        description: z.ZodString;
        evidence: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        description: string;
        evidence: string[];
        title: string;
    }, {
        description: string;
        title: string;
        evidence?: string[] | undefined;
    }>, "many">>;
    improvementAreas: z.ZodDefault<z.ZodArray<z.ZodObject<{
        area: z.ZodString;
        reasoning: z.ZodString;
        suggestedAction: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        reasoning: string;
        area: string;
        suggestedAction: string;
    }, {
        reasoning: string;
        area: string;
        suggestedAction: string;
    }>, "many">>;
    careerInsights: z.ZodObject<{
        suggestedRoles: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        technicalDirections: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        recommendedSkills: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        projectIdeas: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        nextLearningSteps: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        suggestedRoles: string[];
        technicalDirections: string[];
        recommendedSkills: string[];
        projectIdeas: string[];
        nextLearningSteps: string[];
    }, {
        suggestedRoles?: string[] | undefined;
        technicalDirections?: string[] | undefined;
        recommendedSkills?: string[] | undefined;
        projectIdeas?: string[] | undefined;
        nextLearningSteps?: string[] | undefined;
    }>;
    limitations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    overview: {
        summary: string;
        professionalPositioning: string;
        mainTechnicalFocus: string;
        experienceOverview: string;
        developerProfileOverview: string;
        primaryFocus: string[];
    };
    skillsAssessment: {
        name: string;
        category: "Programming Languages" | "Frontend Development" | "Backend Development" | "Databases" | "Frameworks and Libraries" | "Cloud and DevOps" | "AI and Machine Learning" | "Tools and Technologies";
        assessment: "Strong Evidence" | "Moderate Evidence" | "Limited Evidence" | "Not Enough Evidence";
        confidence: "High" | "Medium" | "Low";
        evidenceSources: string[];
        evidence: string[];
        reasoning: string;
    }[];
    projectAnalysis: {
        name: string;
        source: "github" | "linkedin";
        overview: string;
        evidence: string[];
        technologiesUsed: string[];
        mainFunctionality: string;
        technicalComplexity: string;
        developmentPatterns: string[];
        potentialChallenges: string[];
        metadataOnlyNote: string;
    }[];
    experienceAnalysis: {
        summary: string;
        careerProgression: string[];
        roleTransitions: string[];
        technologiesByRole: {
            company: string | null;
            role: string;
            technologies: string[];
        }[];
        demonstratedResponsibilities: string[];
        evidenceBackedAchievements: string[];
    };
    strengths: {
        description: string;
        evidence: string[];
        title: string;
    }[];
    improvementAreas: {
        reasoning: string;
        area: string;
        suggestedAction: string;
    }[];
    careerInsights: {
        suggestedRoles: string[];
        technicalDirections: string[];
        recommendedSkills: string[];
        projectIdeas: string[];
        nextLearningSteps: string[];
    };
    limitations: string[];
}, {
    overview: {
        summary: string;
        professionalPositioning: string;
        mainTechnicalFocus: string;
        experienceOverview: string;
        developerProfileOverview: string;
        primaryFocus?: string[] | undefined;
    };
    experienceAnalysis: {
        summary: string;
        careerProgression?: string[] | undefined;
        roleTransitions?: string[] | undefined;
        technologiesByRole?: {
            company: string | null;
            role: string;
            technologies?: string[] | undefined;
        }[] | undefined;
        demonstratedResponsibilities?: string[] | undefined;
        evidenceBackedAchievements?: string[] | undefined;
    };
    careerInsights: {
        suggestedRoles?: string[] | undefined;
        technicalDirections?: string[] | undefined;
        recommendedSkills?: string[] | undefined;
        projectIdeas?: string[] | undefined;
        nextLearningSteps?: string[] | undefined;
    };
    skillsAssessment?: {
        name: string;
        category: "Programming Languages" | "Frontend Development" | "Backend Development" | "Databases" | "Frameworks and Libraries" | "Cloud and DevOps" | "AI and Machine Learning" | "Tools and Technologies";
        assessment: "Strong Evidence" | "Moderate Evidence" | "Limited Evidence" | "Not Enough Evidence";
        confidence: "High" | "Medium" | "Low";
        reasoning: string;
        evidenceSources?: string[] | undefined;
        evidence?: string[] | undefined;
    }[] | undefined;
    projectAnalysis?: {
        name: string;
        source: "github" | "linkedin";
        overview: string;
        mainFunctionality: string;
        technicalComplexity: string;
        metadataOnlyNote: string;
        evidence?: string[] | undefined;
        technologiesUsed?: string[] | undefined;
        developmentPatterns?: string[] | undefined;
        potentialChallenges?: string[] | undefined;
    }[] | undefined;
    strengths?: {
        description: string;
        title: string;
        evidence?: string[] | undefined;
    }[] | undefined;
    improvementAreas?: {
        reasoning: string;
        area: string;
        suggestedAction: string;
    }[] | undefined;
    limitations?: string[] | undefined;
}>;
export type AnalysisRequestInput = z.infer<typeof analysisRequestSchema>;
