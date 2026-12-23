export interface GitHubUserRaw {
    login: string;
    id: number;
    avatar_url: string;
    html_url: string;
    name: string | null;
    company: string | null;
    blog: string | null;
    location: string | null;
    email: string | null;
    bio: string | null;
    twitter_username: string | null;
    public_repos: number;
    public_gists: number;
    followers: number;
    following: number;
    created_at: string;
    updated_at: string;
}
export interface GitHubLicenseRaw {
    key: string;
    name: string;
    spdx_id: string | null;
}
export interface GitHubRepoRaw {
    id: number;
    name: string;
    full_name: string;
    description: string | null;
    html_url: string;
    homepage: string | null;
    language: string | null;
    stargazers_count: number;
    forks_count: number;
    watchers_count: number;
    open_issues_count: number;
    size: number;
    topics?: string[];
    fork: boolean;
    archived: boolean;
    created_at: string;
    updated_at: string;
    pushed_at: string | null;
    license: GitHubLicenseRaw | null;
}
export type GitHubRepoLanguagesRaw = Record<string, number>;
export interface GitHubEventRaw {
    id: string;
    type: string | null;
    public: boolean;
    created_at: string;
    repo: {
        id: number;
        name: string;
    };
    payload?: {
        action?: string;
        ref_type?: string;
        size?: number;
    };
}
export interface NormalizedGitHubProfile {
    username: string;
    id: number;
    name: string | null;
    avatarUrl: string;
    bio: string | null;
    company: string | null;
    location: string | null;
    website: string | null;
    email: string | null;
    twitterUsername: string | null;
    profileUrl: string;
    followers: number;
    following: number;
    publicRepos: number;
    publicGists: number;
    createdAt: string;
    updatedAt: string;
}
export interface NormalizedGitHubRepository {
    id: number;
    name: string;
    fullName: string;
    description: string | null;
    htmlUrl: string;
    homepage: string | null;
    language: string | null;
    stargazersCount: number;
    forksCount: number;
    watchersCount: number;
    openIssuesCount: number;
    size: number;
    topics: string[];
    fork: boolean;
    archived: boolean;
    createdAt: string;
    updatedAt: string;
    pushedAt: string | null;
    license: string | null;
}
export interface NormalizedGitHubEvent {
    id: string;
    type: string;
    repoName: string;
    createdAt: string;
    public: boolean;
    metadata: {
        action: string | null;
        refType: string | null;
        commitCount: number | null;
    };
}
export interface GitHubRateLimitInfo {
    limit: number | null;
    remaining: number | null;
    resetAt: string | null;
    authenticated: boolean;
}
export interface DataAvailability {
    profile: "available" | "unavailable";
    repositories: "available" | "empty" | "unavailable";
    languages: "available" | "partial" | "empty" | "unavailable";
    events: "available" | "empty" | "unavailable";
    warnings: string[];
}
export interface NormalizedGitHubLanguages {
    byRepository: Record<string, Record<string, number>>;
    totalBytes: Record<string, number>;
}
export interface NormalizedGitHubAnalysis {
    profile: NormalizedGitHubProfile;
    repositories: NormalizedGitHubRepository[];
    repositoryPagination: {
        page: number;
        perPage: number;
        includeForks: boolean;
        totalReturned: number;
        forksExcludedCount: number;
    };
    languages: NormalizedGitHubLanguages;
    recentEvents: NormalizedGitHubEvent[];
    meta: {
        source: "github";
        fetchedAt: string;
        cached: boolean;
        rateLimit: GitHubRateLimitInfo;
        dataAvailability: DataAvailability;
    };
}
