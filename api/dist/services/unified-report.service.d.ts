import type { UnifiedReportResponse } from "../types/report.types.js";
export declare class UnifiedReportService {
    private readonly reportStore;
    buildReport(rawBody: unknown): UnifiedReportResponse;
    getReportById(profileId: string): UnifiedReportResponse;
    private buildGitHubSummary;
    private consolidateSkills;
    private buildUnifiedProjects;
    private buildTimeline;
    private computeTotalExperience;
    private buildSourcesList;
}
export declare const unifiedReportService: UnifiedReportService;
