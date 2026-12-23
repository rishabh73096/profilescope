import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApp } from "../src/app.js";
import { UnifiedReportService } from "../src/services/unified-report.service.js";
import { AppError } from "../src/utils/api-response.js";

const SAMPLE_GITHUB = {
  profile: {
    username: "octocat",
    id: 1,
    name: "The Octocat",
    avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
    bio: "Open source developer",
    company: "@github",
    location: "San Francisco",
    website: "https://github.blog",
    email: null,
    twitterUsername: null,
    profileUrl: "https://github.com/octocat",
    followers: 1000,
    following: 5,
    publicRepos: 1,
    publicGists: 0,
    createdAt: "2011-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  repositories: [
    {
      id: 101,
      name: "core-api",
      fullName: "octocat/core-api",
      description: "TypeScript API service",
      htmlUrl: "https://github.com/octocat/core-api",
      homepage: null,
      language: "TypeScript",
      stargazersCount: 45,
      forksCount: 8,
      watchersCount: 45,
      openIssuesCount: 1,
      size: 400,
      topics: ["typescript", "express"],
      fork: false,
      archived: false,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2026-12-01T00:00:00Z",
      pushedAt: "2026-12-01T00:00:00Z",
      license: "MIT",
    },
  ],
  repositoryPagination: {
    page: 1,
    perPage: 100,
    includeForks: true,
    totalReturned: 1,
    forksExcludedCount: 0,
  },
  languages: {
    byRepository: { "core-api": { TypeScript: 12000 } },
    totalBytes: { TypeScript: 12000 },
  },
  recentEvents: [],
  meta: {
    source: "github" as const,
    fetchedAt: "2026-12-23T12:00:00Z",
    cached: false,
    rateLimit: { limit: 60, remaining: 55, resetAt: null, authenticated: false },
    dataAvailability: {
      profile: "available" as const,
      repositories: "available" as const,
      languages: "available" as const,
      events: "empty" as const,
      warnings: [],
    },
  },
};

const SAMPLE_LINKEDIN = {
  basic: {
    fullName: "Jane Doe",
    headline: "Senior Backend Engineer",
    profileUrl: "https://www.linkedin.com/in/janedoe",
    profileImage: null,
    location: "San Francisco",
    about: "Backend engineer.",
    currentCompany: "Example Corp",
    currentPosition: "Senior Engineer",
  },
  experience: [
    {
      jobTitle: "Junior Engineer",
      companyName: "Start Inc",
      startDate: "Jan 2019",
      endDate: "Dec 2021",
      isCurrent: false,
      description: "Worked on APIs.",
    },
    {
      jobTitle: "Senior Engineer",
      companyName: "Example Corp",
      startDate: "Jan 2022",
      endDate: null,
      isCurrent: true,
      description: "Leading TypeScript services.",
    },
  ],
  education: [
    {
      institutionName: "State University",
      degree: "B.S.",
      fieldOfStudy: "Computer Science",
      startYear: "2015",
      endYear: "2019",
    },
  ],
  skills: ["TypeScript", "PostgreSQL"],
  certifications: [],
  additional: {
    languages: ["English"],
    volunteerExperience: [],
    projects: [
      "https://github.com/octocat/core-api (duplicate ref)",
      "Internal Analytics Portal",
    ],
    publications: [],
    courses: [],
    awards: [],
    recommendations: [],
  },
  meta: {
    source: "pdf_upload" as const,
    importedAt: "2026-12-23T12:00:00Z",
    consentConfirmed: true,
    warnings: [],
  },
};

describe("UnifiedReportService", () => {
  it("builds a GitHub-only report when LinkedIn and AI are unavailable", () => {
    const service = new UnifiedReportService();
    const report = service.buildReport({
      profileId: "github-octocat",
      github: SAMPLE_GITHUB,
    });

    assert.equal(report.mode, "github_only");
    assert.equal(report.dataCoverage.githubAvailable, true);
    assert.equal(report.dataCoverage.linkedinAvailable, false);
    assert.equal(report.dataCoverage.aiAnalysisAvailable, false);
    assert.equal(report.aiInsights.available, false);
    assert.equal(report.githubSummary?.totalStars, 45);
    assert.equal(report.sources[0].trustLevel, "retrieved_source");
    assert.equal(report.sources[1].trustLevel, "unavailable");
  });

  it("builds a LinkedIn-only report and handles missing repositories", () => {
    const service = new UnifiedReportService();
    const report = service.buildReport({
      profileId: "linkedin-jane",
      linkedin: SAMPLE_LINKEDIN,
    });

    assert.equal(report.mode, "linkedin_only");
    assert.equal(report.githubSummary, null);
    assert.equal(report.dataCoverage.employmentAvailable, true);
    assert.equal(report.dataCoverage.educationAvailable, true);
    assert.equal(report.timeline.length, 3);
    // Chronologically sorted descending: Senior Engineer (current) -> Junior Engineer (2021) -> B.S. (2019)
    assert.equal(report.timeline[0].title, "Senior Engineer");
    assert.equal(report.timeline[1].title, "Junior Engineer");
    assert.equal(report.timeline[2].kind, "education");
  });

  it("combines GitHub + LinkedIn, deduplicates skills and explicit duplicate project URLs", () => {
    const service = new UnifiedReportService();
    const report = service.buildReport({
      profileId: "combined-octocat",
      github: SAMPLE_GITHUB,
      linkedin: SAMPLE_LINKEDIN,
    });

    assert.equal(report.mode, "combined");
    // TypeScript appears in both GitHub & LinkedIn -> consolidated into 1 skill entry with 2 sources
    const tsSkill = report.skills.find(
      (s) => s.name.toLowerCase() === "typescript",
    );
    assert.ok(tsSkill);
    assert.ok(tsSkill.evidenceSources.includes("GitHub Repositories"));
    assert.ok(tsSkill.evidenceSources.includes("LinkedIn Profile"));
    assert.equal(
      report.skills.filter((s) => s.name.toLowerCase() === "typescript").length,
      1,
    );

    // Duplicate project referencing https://github.com/octocat/core-api is skipped; Internal Analytics Portal is kept
    assert.equal(report.projects.length, 2);
    assert.equal(report.projects[0].sourcePlatform, "github");
    assert.equal(report.projects[1].sourcePlatform, "linkedin");
    assert.equal(report.projects[1].name, "Internal Analytics Portal");
  });

  it("throws 404 when report ID does not exist", () => {
    const service = new UnifiedReportService();
    assert.throws(
      () => service.getReportById("missing-id"),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 404 &&
        err.code === "REPORT_NOT_FOUND",
    );
  });
});

describe("Express Report Routes", () => {
  it("builds and retrieves a report by ID and validates profileId", async () => {
    const app = createApp();
    const server = app.listen(0);
    const address = server.address();
    if (!address || typeof address === "string") {
      server.close();
      throw new Error("Failed to bind test server");
    }

    const baseUrl = `http://127.0.0.1:${address.port}`;
    try {
      const buildRes = await fetch(`${baseUrl}/api/report/build`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: "github-octocat",
          github: SAMPLE_GITHUB,
        }),
      });
      assert.equal(buildRes.status, 200);

      const getRes = await fetch(`${baseUrl}/api/report/github-octocat`);
      assert.equal(getRes.status, 200);
      const getJson = (await getRes.json()) as {
        success: boolean;
        data: { profileId: string };
      };
      assert.equal(getJson.success, true);
      assert.equal(getJson.data.profileId, "github-octocat");

      const badIdRes = await fetch(`${baseUrl}/api/report/bad$id!`);
      assert.equal(badIdRes.status, 400);
    } finally {
      server.close();
    }
  });
});
