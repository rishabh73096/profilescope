import { z } from "zod";
export declare const linkedInExperienceSchema: z.ZodObject<{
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
}>;
export declare const linkedInEducationSchema: z.ZodObject<{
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
}>;
export declare const linkedInCertificationSchema: z.ZodObject<{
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
}>;
export declare const linkedInAdditionalInfoSchema: z.ZodObject<{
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
}>;
export declare const normalizedLinkedInProfileSchema: z.ZodObject<{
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
}>;
export declare const manualLinkedInImportSchema: z.ZodObject<{
    consent: z.ZodLiteral<true>;
    basic: z.ZodObject<{
        fullName: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
        headline: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
        profileUrl: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
        profileImage: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
        location: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
        about: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
        currentCompany: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
        currentPosition: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string | null, string>>>;
    }, "strip", z.ZodTypeAny, {
        location?: string | null | undefined;
        fullName?: string | null | undefined;
        headline?: string | null | undefined;
        profileUrl?: string | null | undefined;
        profileImage?: string | null | undefined;
        about?: string | null | undefined;
        currentCompany?: string | null | undefined;
        currentPosition?: string | null | undefined;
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
    experience: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodObject<{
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
    }>, "many">>>;
    education: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodObject<{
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
    }>, "many">>>;
    skills: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
    certifications: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodObject<{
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
    }>, "many">>>;
    additional: z.ZodOptional<z.ZodObject<{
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
}, "strip", z.ZodTypeAny, {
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
    consent: true;
    additional?: {
        languages: string[];
        volunteerExperience: string[];
        projects: string[];
        publications: string[];
        courses: string[];
        awards: string[];
        recommendations: string[];
    } | undefined;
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
    consent: true;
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
}>;
