export type LinkedInImportSource = "linkedin_oauth" | "pdf_upload" | "manual_input";
export interface LinkedInExperience {
    jobTitle?: string | null;
    companyName?: string | null;
    employmentType?: string | null;
    location?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    isCurrent?: boolean;
    description?: string | null;
}
export interface LinkedInEducation {
    institutionName?: string | null;
    degree?: string | null;
    fieldOfStudy?: string | null;
    startYear?: string | null;
    endYear?: string | null;
    description?: string | null;
}
export interface LinkedInCertification {
    name?: string | null;
    issuingOrganization?: string | null;
    issueDate?: string | null;
    expirationDate?: string | null;
    credentialUrl?: string | null;
}
export interface LinkedInAdditionalInfo {
    languages: string[];
    volunteerExperience: string[];
    projects: string[];
    publications: string[];
    courses: string[];
    awards: string[];
    recommendations: string[];
}
export interface NormalizedLinkedInProfile {
    basic: {
        fullName: string | null;
        headline: string | null;
        profileUrl: string | null;
        profileImage: string | null;
        location: string | null;
        about: string | null;
        currentCompany: string | null;
        currentPosition: string | null;
    };
    experience: LinkedInExperience[];
    education: LinkedInEducation[];
    skills: string[];
    certifications: LinkedInCertification[];
    additional: LinkedInAdditionalInfo;
    meta: {
        source: LinkedInImportSource;
        importedAt: string;
        consentConfirmed: boolean;
        warnings: string[];
    };
}
