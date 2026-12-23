import type { GitHubRateLimitInfo, GitHubRepoLanguagesRaw, NormalizedGitHubAnalysis, NormalizedGitHubEvent, NormalizedGitHubLanguages, NormalizedGitHubProfile, NormalizedGitHubRepository } from "../types/github.types.js";
export interface GitHubServiceOptions {
    fetchFn?: typeof fetch;
    githubToken?: string;
    apiBaseUrl?: string;
    timeoutMs?: number;
    cacheTtlSeconds?: number;
}
export interface RepositoryQueryOptions {
    page: number;
    perPage: number;
    sort: "updated" | "created" | "pushed" | "full_name";
    direction: "asc" | "desc";
    includeForks: boolean;
}
export declare class GitHubService {
    private readonly fetchFn;
    private readonly githubToken;
    private readonly apiBaseUrl;
    private readonly timeoutMs;
    private readonly cacheTtlMs;
    private readonly cache;
    private readonly inFlight;
    constructor(options?: GitHubServiceOptions);
    private getFromCache;
    private setCache;
    private requestGitHub;
    private normalizeProfile;
    private normalizeRepository;
    private normalizeEvent;
    fetchUserProfile(username: string): Promise<{
        profile: NormalizedGitHubProfile;
        rateLimit: GitHubRateLimitInfo;
    }>;
    fetchUserRepositories(username: string, options: RepositoryQueryOptions): Promise<{
        repositories: NormalizedGitHubRepository[];
        totalReturned: number;
        forksExcludedCount: number;
        rateLimit: GitHubRateLimitInfo;
    }>;
    fetchRepositoryLanguages(owner: string, repo: string): Promise<GitHubRepoLanguagesRaw>;
    fetchLanguagesForRepositories(owner: string, repositories: NormalizedGitHubRepository[], limit?: number): Promise<{
        languages: NormalizedGitHubLanguages;
        status: "available" | "partial" | "empty" | "unavailable";
        warning: string | null;
    }>;
    fetchUserPublicEvents(username: string, page?: number, perPage?: number): Promise<{
        events: NormalizedGitHubEvent[];
        rateLimit: GitHubRateLimitInfo;
    }>;
    getProfileAnalysis(username: string, repoOptions?: RepositoryQueryOptions, bypassCache?: boolean): Promise<NormalizedGitHubAnalysis>;
    private executeProfileAnalysis;
}
export declare const githubService: GitHubService;
