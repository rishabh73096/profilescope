export type SkillCategory = "Programming Languages" | "Frontend Development" | "Backend Development" | "Databases" | "Frameworks and Libraries" | "Cloud and DevOps" | "AI and Machine Learning" | "Tools and Technologies";
export type SkillAssessmentLabel = "Strong Evidence" | "Moderate Evidence" | "Limited Evidence" | "Not Enough Evidence";
export type ConfidenceLevel = "High" | "Medium" | "Low";
export type AnalysisMode = "github_only" | "linkedin_only" | "combined";
export interface SkillAssessmentItem {
    name: string;
    category: SkillCategory;
    assessment: SkillAssessmentLabel;
    confidence: ConfidenceLevel;
    evidenceSources: string[];
    evidence: string[];
    reasoning: string;
}
export interface ProjectAnalysisItem {
    name: string;
    source: "github" | "linkedin";
    overview: string;
    technologiesUsed: string[];
    mainFunctionality: string;
    technicalComplexity: string;
    developmentPatterns: string[];
    potentialChallenges: string[];
    evidence: string[];
    metadataOnlyNote: string;
}
export interface RoleTechnologyMapping {
    role: string;
    company: string | null;
    technologies: string[];
}
export interface StrengthItem {
    title: string;
    description: string;
    evidence: string[];
}
export interface ImprovementAreaItem {
    area: string;
    reasoning: string;
    suggestedAction: string;
}
export interface AiProfileAnalysisOutput {
    overview: {
        summary: string;
        professionalPositioning: string;
        mainTechnicalFocus: string;
        experienceOverview: string;
        developerProfileOverview: string;
        primaryFocus: string[];
    };
    skillsAssessment: SkillAssessmentItem[];
    projectAnalysis: ProjectAnalysisItem[];
    experienceAnalysis: {
        summary: string;
        careerProgression: string[];
        roleTransitions: string[];
        technologiesByRole: RoleTechnologyMapping[];
        demonstratedResponsibilities: string[];
        evidenceBackedAchievements: string[];
    };
    strengths: StrengthItem[];
    improvementAreas: ImprovementAreaItem[];
    careerInsights: {
        suggestedRoles: string[];
        technicalDirections: string[];
        recommendedSkills: string[];
        projectIdeas: string[];
        nextLearningSteps: string[];
    };
    limitations: string[];
}
export interface AiProfileAnalysisResponse extends AiProfileAnalysisOutput {
    evidenceAndSources: {
        githubAvailable: boolean;
        linkedinAvailable: boolean;
        verifiedSources: string[];
        userProvidedSources: string[];
        missingInformation: string[];
    };
    meta: {
        provider: string;
        model: string;
        analyzedAt: string;
        cached: boolean;
        mode: AnalysisMode;
    };
}
