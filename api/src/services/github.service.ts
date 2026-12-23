import { env } from "../config/env.js";
import type {
  DataAvailability,
  GitHubEventRaw,
  GitHubRateLimitInfo,
  GitHubRepoLanguagesRaw,
  GitHubRepoRaw,
  GitHubUserRaw,
  NormalizedGitHubAnalysis,
  NormalizedGitHubEvent,
  NormalizedGitHubLanguages,
  NormalizedGitHubProfile,
  NormalizedGitHubRepository,
} from "../types/github.types.js";
import { AppError } from "../utils/api-response.js";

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

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

interface GitHubFetchResult<T> {
  data: T;
  rateLimit: GitHubRateLimitInfo;
}

const DEFAULT_LANGUAGE_REPO_LIMIT = 10;

function normalizeNullableString(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function parseRateLimitHeaders(
  headers: Headers,
  authenticated: boolean,
): GitHubRateLimitInfo {
  const limitRaw = headers.get("x-ratelimit-limit");
  const remainingRaw = headers.get("x-ratelimit-remaining");
  const resetRaw = headers.get("x-ratelimit-reset");

  const limit = limitRaw ? Number.parseInt(limitRaw, 10) : null;
  const remaining = remainingRaw ? Number.parseInt(remainingRaw, 10) : null;
  const resetEpoch = resetRaw ? Number.parseInt(resetRaw, 10) : null;

  return {
    limit: Number.isFinite(limit) ? limit : null,
    remaining: Number.isFinite(remaining) ? remaining : null,
    resetAt:
      resetEpoch && Number.isFinite(resetEpoch)
        ? new Date(resetEpoch * 1000).toISOString()
        : null,
    authenticated,
  };
}

export class GitHubService {
  private readonly fetchFn: typeof fetch;
  private readonly githubToken: string;
  private readonly apiBaseUrl: string;
  private readonly timeoutMs: number;
  private readonly cacheTtlMs: number;
  private readonly cache = new Map<string, CacheEntry<unknown>>();
  private readonly inFlight = new Map<string, Promise<unknown>>();

  constructor(options: GitHubServiceOptions = {}) {
    this.fetchFn = options.fetchFn ?? fetch;
    this.githubToken = options.githubToken ?? env.githubToken;
    this.apiBaseUrl = options.apiBaseUrl ?? env.githubApiBaseUrl;
    this.timeoutMs = options.timeoutMs ?? env.githubApiTimeoutMs;
    const ttlSeconds = options.cacheTtlSeconds ?? env.cacheTtlSeconds;
    this.cacheTtlMs = ttlSeconds * 1000;
  }

  private getFromCache<T>(key: string): T | null {
    if (this.cacheTtlMs <= 0) return null;
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return entry.value as T;
  }

  private setCache<T>(key: string, value: T): void {
    if (this.cacheTtlMs <= 0) return;
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + this.cacheTtlMs,
    });
  }

  private async requestGitHub<T>(path: string): Promise<GitHubFetchResult<T>> {
    const url = `${this.apiBaseUrl}${path}`;
    const hasToken = this.githubToken.length > 0;
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "ProfileScope-M2",
    };

    if (hasToken) {
      headers.Authorization = `Bearer ${this.githubToken}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    let response: Response;
    try {
      response = await this.fetchFn(url, {
        method: "GET",
        headers,
        signal: controller.signal,
      });
    } catch (error) {
      clearTimeout(timer);
      if (
        error instanceof Error &&
        (error.name === "AbortError" || error.name === "TimeoutError")
      ) {
        throw new AppError(
          504,
          "GITHUB_REQUEST_TIMEOUT",
          "GitHub API request timed out. Please try again.",
        );
      }
      throw new AppError(
        503,
        "GITHUB_API_UNAVAILABLE",
        "Unable to reach the GitHub API.",
      );
    } finally {
      clearTimeout(timer);
    }

    const rateLimit = parseRateLimitHeaders(response.headers, hasToken);

    if (response.status === 404) {
      throw new AppError(
        404,
        "GITHUB_PROFILE_NOT_FOUND",
        "The requested GitHub profile or resource could not be found.",
      );
    }

    if (response.status === 403 || response.status === 429) {
      const isRateLimited =
        response.status === 429 ||
        rateLimit.remaining === 0 ||
        response.headers.has("retry-after");

      if (isRateLimited) {
        throw new AppError(
          429,
          "GITHUB_RATE_LIMIT_EXCEEDED",
          "GitHub API rate limit exceeded. Please wait before retrying or configure a server-side GITHUB_TOKEN.",
          { resetAt: rateLimit.resetAt },
        );
      }

      throw new AppError(
        403,
        "GITHUB_ACCESS_FORBIDDEN",
        "Access to the requested GitHub resource was forbidden.",
      );
    }

    if (response.status >= 500) {
      throw new AppError(
        502,
        "GITHUB_API_UNAVAILABLE",
        "GitHub API is temporarily unavailable.",
      );
    }

    if (!response.ok) {
      throw new AppError(
        response.status,
        "GITHUB_API_ERROR",
        `GitHub API returned unexpected status ${response.status}.`,
      );
    }

    let json: unknown;
    try {
      json = await response.json();
    } catch {
      throw new AppError(
        502,
        "GITHUB_INVALID_RESPONSE",
        "Received an invalid JSON response from the GitHub API.",
      );
    }

    if (json === null || typeof json !== "object") {
      throw new AppError(
        502,
        "GITHUB_INVALID_RESPONSE",
        "Received an unexpected response payload from the GitHub API.",
      );
    }

    return { data: json as T, rateLimit };
  }

  private normalizeProfile(raw: GitHubUserRaw): NormalizedGitHubProfile {
    if (typeof raw.login !== "string" || typeof raw.id !== "number") {
      throw new AppError(
        502,
        "GITHUB_INVALID_RESPONSE",
        "GitHub profile response is missing required fields.",
      );
    }

    return {
      username: raw.login,
      id: raw.id,
      name: normalizeNullableString(raw.name),
      avatarUrl: raw.avatar_url,
      bio: normalizeNullableString(raw.bio),
      company: normalizeNullableString(raw.company),
      location: normalizeNullableString(raw.location),
      website: normalizeNullableString(raw.blog),
      email: normalizeNullableString(raw.email),
      twitterUsername: normalizeNullableString(raw.twitter_username),
      profileUrl: raw.html_url,
      followers: raw.followers ?? 0,
      following: raw.following ?? 0,
      publicRepos: raw.public_repos ?? 0,
      publicGists: raw.public_gists ?? 0,
      createdAt: raw.created_at,
      updatedAt: raw.updated_at,
    };
  }

  private normalizeRepository(raw: GitHubRepoRaw): NormalizedGitHubRepository {
    return {
      id: raw.id,
      name: raw.name,
      fullName: raw.full_name,
      description: normalizeNullableString(raw.description),
      htmlUrl: raw.html_url,
      homepage: normalizeNullableString(raw.homepage),
      language: normalizeNullableString(raw.language),
      stargazersCount: raw.stargazers_count ?? 0,
      forksCount: raw.forks_count ?? 0,
      watchersCount: raw.watchers_count ?? 0,
      openIssuesCount: raw.open_issues_count ?? 0,
      size: raw.size ?? 0,
      topics: Array.isArray(raw.topics) ? raw.topics : [],
      fork: Boolean(raw.fork),
      archived: Boolean(raw.archived),
      createdAt: raw.created_at,
      updatedAt: raw.updated_at,
      pushedAt: raw.pushed_at ?? null,
      license: raw.license?.spdx_id ?? raw.license?.name ?? null,
    };
  }

  private normalizeEvent(raw: GitHubEventRaw): NormalizedGitHubEvent {
    return {
      id: raw.id,
      type: raw.type ?? "UnknownEvent",
      repoName: raw.repo?.name ?? "unknown",
      createdAt: raw.created_at,
      public: Boolean(raw.public),
      metadata: {
        action: raw.payload?.action ?? null,
        refType: raw.payload?.ref_type ?? null,
        commitCount:
          typeof raw.payload?.size === "number" ? raw.payload.size : null,
      },
    };
  }

  public async fetchUserProfile(username: string): Promise<{
    profile: NormalizedGitHubProfile;
    rateLimit: GitHubRateLimitInfo;
  }> {
    const encoded = encodeURIComponent(username);
    const { data, rateLimit } = await this.requestGitHub<GitHubUserRaw>(
      `/users/${encoded}`,
    );
    return {
      profile: this.normalizeProfile(data),
      rateLimit,
    };
  }

  public async fetchUserRepositories(
    username: string,
    options: RepositoryQueryOptions,
  ): Promise<{
    repositories: NormalizedGitHubRepository[];
    totalReturned: number;
    forksExcludedCount: number;
    rateLimit: GitHubRateLimitInfo;
  }> {
    const encoded = encodeURIComponent(username);
    const params = new URLSearchParams({
      page: String(options.page),
      per_page: String(options.perPage),
      sort: options.sort,
      direction: options.direction,
    });

    const { data, rateLimit } = await this.requestGitHub<GitHubRepoRaw[]>(
      `/users/${encoded}/repos?${params.toString()}`,
    );

    if (!Array.isArray(data)) {
      throw new AppError(
        502,
        "GITHUB_INVALID_RESPONSE",
        "Expected an array of repositories from the GitHub API.",
      );
    }

    const normalized = data.map((repo) => this.normalizeRepository(repo));
    const filtered = options.includeForks
      ? normalized
      : normalized.filter((repo) => !repo.fork);

    return {
      repositories: filtered,
      totalReturned: filtered.length,
      forksExcludedCount: normalized.length - filtered.length,
      rateLimit,
    };
  }

  public async fetchRepositoryLanguages(
    owner: string,
    repo: string,
  ): Promise<GitHubRepoLanguagesRaw> {
    const { data } = await this.requestGitHub<GitHubRepoLanguagesRaw>(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/languages`,
    );
    return data;
  }

  public async fetchLanguagesForRepositories(
    owner: string,
    repositories: NormalizedGitHubRepository[],
    limit = DEFAULT_LANGUAGE_REPO_LIMIT,
  ): Promise<{
    languages: NormalizedGitHubLanguages;
    status: "available" | "partial" | "empty" | "unavailable";
    warning: string | null;
  }> {
    const targetRepos = repositories.slice(0, limit);
    if (targetRepos.length === 0) {
      return {
        languages: { byRepository: {}, totalBytes: {} },
        status: "empty",
        warning: null,
      };
    }

    const results = await Promise.allSettled(
      targetRepos.map(async (repo) => ({
        repoName: repo.name,
        bytes: await this.fetchRepositoryLanguages(owner, repo.name),
      })),
    );

    const byRepository: Record<string, Record<string, number>> = {};
    const totalBytes: Record<string, number> = {};
    let failureCount = 0;

    for (const result of results) {
      if (result.status === "fulfilled") {
        byRepository[result.value.repoName] = result.value.bytes;
        for (const [lang, count] of Object.entries(result.value.bytes)) {
          if (typeof count === "number" && Number.isFinite(count)) {
            totalBytes[lang] = (totalBytes[lang] ?? 0) + count;
          }
        }
      } else {
        failureCount += 1;
      }
    }

    if (failureCount === targetRepos.length) {
      return {
        languages: { byRepository: {}, totalBytes: {} },
        status: "unavailable",
        warning: "Repository language byte counts could not be retrieved.",
      };
    }

    if (failureCount > 0) {
      return {
        languages: { byRepository, totalBytes },
        status: "partial",
        warning: `Language data could not be fetched for ${failureCount} of ${targetRepos.length} repositories.`,
      };
    }

    return {
      languages: { byRepository, totalBytes },
      status: "available",
      warning: null,
    };
  }

  public async fetchUserPublicEvents(
    username: string,
    page = 1,
    perPage = 15,
  ): Promise<{
    events: NormalizedGitHubEvent[];
    rateLimit: GitHubRateLimitInfo;
  }> {
    const encoded = encodeURIComponent(username);
    const params = new URLSearchParams({
      page: String(page),
      per_page: String(perPage),
    });

    const { data, rateLimit } = await this.requestGitHub<GitHubEventRaw[]>(
      `/users/${encoded}/events/public?${params.toString()}`,
    );

    if (!Array.isArray(data)) {
      throw new AppError(
        502,
        "GITHUB_INVALID_RESPONSE",
        "Expected an array of public events from the GitHub API.",
      );
    }

    return {
      events: data.map((event) => this.normalizeEvent(event)),
      rateLimit,
    };
  }

  public async getProfileAnalysis(
    username: string,
    repoOptions: RepositoryQueryOptions = {
      page: 1,
      perPage: 10,
      sort: "updated",
      direction: "desc",
      includeForks: false,
    },
    bypassCache = false,
  ): Promise<NormalizedGitHubAnalysis> {
    const cacheKey = `analysis:${username.toLowerCase()}:${JSON.stringify(repoOptions)}`;
    if (!bypassCache) {
      const cached = this.getFromCache<NormalizedGitHubAnalysis>(cacheKey);
      if (cached) {
        return {
          ...cached,
          meta: {
            ...cached.meta,
            cached: true,
          },
        };
      }
    }

    const existingInFlight = this.inFlight.get(cacheKey);
    if (existingInFlight) {
      return existingInFlight as Promise<NormalizedGitHubAnalysis>;
    }

    const promise = this.executeProfileAnalysis(username, repoOptions)
      .then((result) => {
        this.setCache(cacheKey, result);
        return result;
      })
      .finally(() => {
        this.inFlight.delete(cacheKey);
      });

    this.inFlight.set(cacheKey, promise);
    return promise;
  }

  private async executeProfileAnalysis(
    username: string,
    repoOptions: RepositoryQueryOptions,
  ): Promise<NormalizedGitHubAnalysis> {
    // Primary profile fetch — propagates 404, 429, timeout, etc.
    const { profile, rateLimit: profileRateLimit } =
      await this.fetchUserProfile(username);

    const warnings: string[] = [];
    const dataAvailability: DataAvailability = {
      profile: "available",
      repositories: "unavailable",
      languages: "unavailable",
      events: "unavailable",
      warnings,
    };

    const [reposResult, eventsResult] = await Promise.allSettled([
      this.fetchUserRepositories(profile.username, repoOptions),
      this.fetchUserPublicEvents(profile.username, 1, 15),
    ]);

    let repositories: NormalizedGitHubRepository[] = [];
    let forksExcludedCount = 0;
    let latestRateLimit = profileRateLimit;

    if (reposResult.status === "fulfilled") {
      repositories = reposResult.value.repositories;
      forksExcludedCount = reposResult.value.forksExcludedCount;
      latestRateLimit = reposResult.value.rateLimit;
      dataAvailability.repositories =
        repositories.length > 0 ? "available" : "empty";
    } else {
      warnings.push(
        reposResult.reason instanceof Error
          ? reposResult.reason.message
          : "Repositories could not be fetched.",
      );
    }

    let languages: NormalizedGitHubLanguages = {
      byRepository: {},
      totalBytes: {},
    };

    const originalRepositoriesForLanguages = repositories.filter(
      (repo) => !repo.fork,
    );
    const languageTargetRepos =
      originalRepositoriesForLanguages.length > 0
        ? originalRepositoriesForLanguages
        : repositories;

    if (languageTargetRepos.length > 0) {
      const langResult = await this.fetchLanguagesForRepositories(
        profile.username,
        languageTargetRepos,
        DEFAULT_LANGUAGE_REPO_LIMIT,
      );
      languages = langResult.languages;
      dataAvailability.languages = langResult.status;
      if (langResult.warning) {
        warnings.push(langResult.warning);
      }
    } else if (dataAvailability.repositories === "empty") {
      dataAvailability.languages = "empty";
    }

    let recentEvents: NormalizedGitHubEvent[] = [];
    if (eventsResult.status === "fulfilled") {
      recentEvents = eventsResult.value.events;
      latestRateLimit = eventsResult.value.rateLimit;
      dataAvailability.events = recentEvents.length > 0 ? "available" : "empty";
    } else {
      warnings.push(
        eventsResult.reason instanceof Error
          ? eventsResult.reason.message
          : "Recent public events could not be fetched.",
      );
    }

    return {
      profile,
      repositories,
      repositoryPagination: {
        page: repoOptions.page,
        perPage: repoOptions.perPage,
        includeForks: repoOptions.includeForks,
        totalReturned: repositories.length,
        forksExcludedCount,
      },
      languages,
      recentEvents,
      meta: {
        source: "github",
        fetchedAt: new Date().toISOString(),
        cached: false,
        rateLimit: latestRateLimit,
        dataAvailability,
      },
    };
  }
}

export const githubService = new GitHubService();
