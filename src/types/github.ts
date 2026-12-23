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
  languages: {
    byRepository: Record<string, Record<string, number>>;
    totalBytes: Record<string, number>;
  };
  recentEvents: NormalizedGitHubEvent[];
  meta: {
    source: "github";
    fetchedAt: string;
    cached: boolean;
    rateLimit: {
      limit: number | null;
      remaining: number | null;
      resetAt: string | null;
      authenticated: boolean;
    };
    dataAvailability: {
      profile: "available" | "unavailable";
      repositories: "available" | "empty" | "unavailable";
      languages: "available" | "partial" | "empty" | "unavailable";
      events: "available" | "empty" | "unavailable";
      warnings: string[];
    };
  };
}
