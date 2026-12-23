import type { AiProfileAnalysisResponse, AnalysisMode, ConfidenceLevel, SkillAssessmentLabel } from "./analysis.types.js";
export type UnifiedSkillCategory = "Programming Languages" | "Frontend" | "Backend" | "Databases" | "Frameworks and Libraries" | "Cloud and DevOps" | "AI and Machine Learning" | "Development Tools";
export interface UnifiedSkillItem {
    name: string;
    category: UnifiedSkillCategory;
    assessmentLevel: SkillAssessmentLabel;
    confidence: ConfidenceLevel;
    evidenceSources: string[];
    supportingEvidence: string[];
}
export interface UnifiedProjectItem {
    id: string;
    name: string;
    description: string | null;
    technologies: string[];
    sourcePlatform: "github" | "linkedin";
    githubUrl: string | null;
    liveUrl: string | null;
    stars: number | null;
    forks: number | null;
    complexityAssessment: string | null;
    evidence: string[];
}
export interface UnifiedTimelineEntry {
    id: string;
    kind: "employment" | "education";
    title: string;
    organization: string;
    startDate: string | null;
    endDate: string | null;
    isCurrent: boolean;
    durationLabel: string | null;
    description: string | null;
    associatedTechnologies: string[];
    sortTimestamp: number;
}
export type SourceTrustLevel = "retrieved_source" | "user_provided" | "ai_interpreted" | "unavailable";
export interface ReportSourceItem {
    category: string;
    platform: string;
    url: string | null;
    importMethod: string;
    availability: "available" | "partial" | "unavailable";
    trustLevel: SourceTrustLevel;
}
export interface UnifiedReportResponse {
    profileId: string;
    mode: AnalysisMode;
    generatedAt: string;
    executiveSummary: {
        fullName: string;
        avatarUrl: string | null;
        headline: string | null;
        location: string | null;
        currentRole: string | null;
        githubUrl: string | null;
        linkedinUrl: string | null;
        availableSources: string[];
        summaryText: string;
        primaryFocus: string[];
    };
    background: {
        about: string | null;
        currentRole: string | null;
        certifications: {
            name: string | null;
            issuingOrganization: string | null;
            issueDate: string | null;
        }[];
        languages: string[];
        totalExperienceLabel: string | null;
    };
    skills: UnifiedSkillItem[];
    githubSummary: {
        username: string;
        profileUrl: string;
        publicRepos: number;
        analyzedReposCount: number;
        totalStars: number;
        totalForks: number;
        followers: number;
        following: number;
        originalRepos: number;
        forkedRepos: number;
        archivedRepos: number;
        languageDistribution: {
            name: string;
            bytes: number;
            percentage: number;
        }[];
        topRepositories: {
            name: string;
            htmlUrl: string;
            description: string | null;
            language: string | null;
            stars: number;
            forks: number;
        }[];
        recentEventsCount: number;
    } | null;
    projects: UnifiedProjectItem[];
    timeline: UnifiedTimelineEntry[];
    aiInsights: {
        available: boolean;
        reason?: string;
        strengths: AiProfileAnalysisResponse["strengths"];
        improvementAreas: AiProfileAnalysisResponse["improvementAreas"];
        careerInsights: AiProfileAnalysisResponse["careerInsights"] | null;
        experienceAnalysis: AiProfileAnalysisResponse["experienceAnalysis"] | null;
        limitations: string[];
    };
    dataCoverage: {
        githubAvailable: boolean;
        linkedinAvailable: boolean;
        aiAnalysisAvailable: boolean;
        projectsAvailable: boolean;
        employmentAvailable: boolean;
        educationAvailable: boolean;
        missingNotes: string[];
    };
    sources: ReportSourceItem[];
}
