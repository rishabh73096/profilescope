import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildActivityDailySeries,
  buildActivityTimeline,
  computeLanguageStats,
  computeOverviewMetrics,
  computeRepositoryDistribution,
  filterAndSortRepositories,
  getTopRepositories,
} from "../src/lib/github/aggregations";
import { generateDeveloperInsights } from "../src/lib/github/analytics";
import type { NormalizedGitHubAnalysis } from "../src/types/github";

function createSampleAnalysis(
  overrides: Partial<NormalizedGitHubAnalysis> = {},
): NormalizedGitHubAnalysis {
  return {
    profile: {
      username: "octocat",
      id: 1,
      name: "The Octocat",
      avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
      bio: "Mascot",
      company: "@github",
      location: "San Francisco",
      website: "https://github.blog",
      email: null,
      twitterUsername: null,
      profileUrl: "https://github.com/octocat",
      followers: 1000,
      following: 10,
      publicRepos: 3,
      publicGists: 0,
      createdAt: "2011-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
    repositories: [
      {
        id: 10,
        name: "alpha",
        fullName: "octocat/alpha",
        description: "Core analytics engine",
        htmlUrl: "https://github.com/octocat/alpha",
        homepage: null,
        language: "TypeScript",
        stargazersCount: 120,
        forksCount: 30,
        watchersCount: 999, // intentionally different from stars to verify no confusion
        openIssuesCount: 4,
        size: 500,
        topics: ["analytics"],
        fork: false,
        archived: false,
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2026-12-10T00:00:00Z",
        pushedAt: "2026-12-10T00:00:00Z",
        license: "MIT",
      },
      {
        id: 11,
        name: "beta-fork",
        fullName: "octocat/beta-fork",
        description: "Forked utility",
        htmlUrl: "https://github.com/octocat/beta-fork",
        homepage: null,
        language: "Python",
        stargazersCount: 15,
        forksCount: 2,
        watchersCount: 15,
        openIssuesCount: 0,
        size: 200,
        topics: [],
        fork: true,
        archived: false,
        createdAt: "2023-01-01T00:00:00Z",
        updatedAt: "2026-11-01T00:00:00Z",
        pushedAt: "2026-11-01T00:00:00Z",
        license: null,
      },
      {
        id: 12,
        name: "legacy-cli",
        fullName: "octocat/legacy-cli",
        description: null,
        htmlUrl: "https://github.com/octocat/legacy-cli",
        homepage: null,
        language: null,
        stargazersCount: 40,
        forksCount: 50,
        watchersCount: 40,
        openIssuesCount: 1,
        size: 100,
        topics: [],
        fork: false,
        archived: true,
        createdAt: "2020-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
        pushedAt: "2024-01-01T00:00:00Z",
        license: null,
      },
    ],
    repositoryPagination: {
      page: 1,
      perPage: 100,
      includeForks: true,
      totalReturned: 3,
      forksExcludedCount: 0,
    },
    languages: {
      byRepository: {
        alpha: { TypeScript: 8000, CSS: 2000 },
      },
      totalBytes: { TypeScript: 8000, CSS: 2000 },
    },
    recentEvents: [
      {
        id: "e1",
        type: "PushEvent",
        repoName: "octocat/alpha",
        createdAt: "2026-12-20T10:00:00Z",
        public: true,
        metadata: { action: null, refType: null, commitCount: 3 },
      },
      {
        id: "e2",
        type: "PullRequestEvent",
        repoName: "octocat/alpha",
        createdAt: "2026-12-19T10:00:00Z",
        public: true,
        metadata: { action: "opened", refType: null, commitCount: null },
      },
    ],
    meta: {
      source: "github",
      fetchedAt: "2026-12-23T12:00:00Z",
      cached: false,
      rateLimit: {
        limit: 60,
        remaining: 55,
        resetAt: null,
        authenticated: false,
      },
      dataAvailability: {
        profile: "available",
        repositories: "available",
        languages: "available",
        events: "available",
        warnings: [],
      },
    },
    ...overrides,
  };
}

describe("M3 Analytics Aggregations", () => {
  it("computes overview metrics without confusing watchers with stars", () => {
    const analysis = createSampleAnalysis();
    const metrics = computeOverviewMetrics(analysis);

    assert.equal(metrics.publicRepos, 3);
    assert.equal(metrics.totalStars, 175); // 120 + 15 + 40
    assert.equal(metrics.totalForks, 82); // 30 + 2 + 50
    assert.equal(metrics.originalRepos, 2);
    assert.equal(metrics.forkedRepos, 1);
    assert.equal(metrics.archivedRepos, 1);
    assert.equal(metrics.activeOriginalRepos, 1);

    const distribution = computeRepositoryDistribution(metrics);
    assert.equal(distribution.length, 3);
  });

  it("computes language percentages from valid byte counts", () => {
    const analysis = createSampleAnalysis();
    const { stats, totalBytes } = computeLanguageStats(analysis);

    assert.equal(totalBytes, 10000);
    assert.equal(stats.length, 2);
    assert.equal(stats[0].name, "TypeScript");
    assert.equal(stats[0].percentage, 80);
    assert.equal(stats[0].repoCount, 1);
    assert.equal(stats[1].name, "CSS");
    assert.equal(stats[1].percentage, 20);
  });

  it("handles empty language data and empty repositories", () => {
    const analysis = createSampleAnalysis({
      repositories: [],
      languages: { byRepository: {}, totalBytes: {} },
      recentEvents: [],
    });

    const metrics = computeOverviewMetrics(analysis);
    const { stats, totalBytes } = computeLanguageStats(analysis);
    const insights = generateDeveloperInsights(analysis, metrics, stats);

    assert.equal(metrics.totalStars, 0);
    assert.equal(totalBytes, 0);
    assert.deepEqual(stats, []);
    assert.equal(insights.length, 1);
    assert.equal(insights[0].id, "no-repos");
  });

  it("filters and sorts repositories by search, language, origin, archive, stars, and forks", () => {
    const { repositories } = createSampleAnalysis();

    const searched = filterAndSortRepositories(repositories, {
      search: "analytics",
      language: "all",
      origin: "all",
      archive: "all",
      sortBy: "stars",
    });
    assert.equal(searched.length, 1);
    assert.equal(searched[0].name, "alpha");

    const forksOnly = filterAndSortRepositories(repositories, {
      search: "",
      language: "all",
      origin: "fork",
      archive: "all",
      sortBy: "stars",
    });
    assert.equal(forksOnly.length, 1);
    assert.equal(forksOnly[0].name, "beta-fork");

    const byForks = filterAndSortRepositories(repositories, {
      search: "",
      language: "all",
      origin: "all",
      archive: "all",
      sortBy: "forks",
    });
    assert.equal(byForks[0].name, "legacy-cli");

    const top = getTopRepositories(repositories);
    assert.equal(top.mostStarred[0].name, "alpha");
    assert.equal(top.mostForked[0].name, "legacy-cli");
    assert.equal(top.recentlyUpdated[0].name, "alpha");
  });

  it("builds activity timeline, daily series, and deterministic insights", () => {
    const analysis = createSampleAnalysis();
    const timeline = buildActivityTimeline(analysis.recentEvents);
    const daily = buildActivityDailySeries(analysis.recentEvents);
    const metrics = computeOverviewMetrics(analysis);
    const { stats } = computeLanguageStats(analysis);
    const insights = generateDeveloperInsights(
      analysis,
      metrics,
      stats,
      new Date("2026-12-23T00:00:00Z").getTime(),
    );

    assert.equal(timeline.length, 2);
    assert.equal(timeline[0].category, "push");
    assert.equal(timeline[1].category, "pull_request");
    assert.equal(daily.length, 2);
    assert.ok(insights.some((i) => i.id === "top-language"));
    assert.ok(insights.some((i) => i.id === "top-starred-repo"));
  });
});
