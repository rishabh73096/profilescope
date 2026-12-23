import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApp } from "../src/app.js";
import type { AiProvider } from "../src/services/ai/ai-provider.interface.js";
import { CompareService } from "../src/services/compare.service.js";
import { GitHubService } from "../src/services/github.service.js";
import {
  buildSafePdfFilename,
  PdfReportService,
} from "../src/services/pdf-report.service.js";
import { UnifiedReportService } from "../src/services/unified-report.service.js";
import { AppError } from "../src/utils/api-response.js";

function makeSampleGitHub(username: string, stars = 25, lang = "TypeScript") {
  return {
    profile: {
      username,
      id: 100,
      name: `${username} Dev`,
      avatarUrl: "https://avatars.githubusercontent.com/u/100?v=4",
      bio: "Software engineer",
      company: "@acme",
      location: "Remote",
      website: null,
      email: null,
      twitterUsername: null,
      profileUrl: `https://github.com/${username}`,
      followers: 200,
      following: 10,
      publicRepos: 2,
      publicGists: 0,
      createdAt: "2020-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
    repositories: [
      {
        id: 1,
        name: "app-core",
        fullName: `${username}/app-core`,
        description: "Core application repository with detailed metadata",
        htmlUrl: `https://github.com/${username}/app-core`,
        homepage: null,
        language: lang,
        stargazersCount: stars,
        forksCount: 5,
        watchersCount: stars,
        openIssuesCount: 0,
        size: 300,
        topics: ["api"],
        fork: false,
        archived: false,
        createdAt: "2023-01-01T00:00:00Z",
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
      byRepository: { "app-core": { [lang]: 10000, CSS: 2000 } },
      totalBytes: { [lang]: 10000, CSS: 2000 },
    },
    recentEvents: [],
    meta: {
      source: "github" as const,
      fetchedAt: "2026-12-23T12:00:00Z",
      cached: false,
      rateLimit: { limit: 60, remaining: 50, resetAt: null, authenticated: false },
      dataAvailability: {
        profile: "available" as const,
        repositories: "available" as const,
        languages: "available" as const,
        events: "empty" as const,
        warnings: [],
      },
    },
  };
}

const SAMPLE_LINKEDIN = {
  basic: {
    fullName: "Jordan Taylor",
    headline: "Principal Platform Engineer",
    profileUrl: "https://www.linkedin.com/in/jordantaylor",
    profileImage: null,
    location: "New York",
    about: "Platform engineering and distributed systems.",
    currentCompany: "CloudCo",
    currentPosition: "Principal Engineer",
  },
  experience: [
    {
      jobTitle: "Principal Engineer",
      companyName: "CloudCo",
      startDate: "Jan 2021",
      endDate: null,
      isCurrent: true,
      description: "Architected multi-region services.",
    },
  ],
  education: [
    {
      institutionName: "Tech Institute",
      degree: "M.S.",
      fieldOfStudy: "Computer Science",
      startYear: "2016",
      endYear: "2018",
    },
  ],
  skills: ["TypeScript", "Go", "Kubernetes"],
  certifications: [],
  additional: {
    languages: ["English"],
    volunteerExperience: [],
    projects: ["Service Mesh Migration"],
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

describe("M7 PDF Report Export", () => {
  it("generates valid PDF buffers for GitHub-only, LinkedIn-only, and long combined reports", async () => {
    const reportService = new UnifiedReportService();
    const pdfService = new PdfReportService();

    const ghOnly = reportService.buildReport({
      profileId: "gh-only",
      github: makeSampleGitHub("octocat"),
    });
    const ghPdf = await pdfService.generateReportPdfBuffer(ghOnly);
    assert.ok(ghPdf.subarray(0, 5).toString("ascii") === "%PDF-");
    assert.equal(
      buildSafePdfFilename(ghOnly),
      "profilescope-report-octocat-dev.pdf",
    );

    const liOnly = reportService.buildReport({
      profileId: "li-only",
      linkedin: SAMPLE_LINKEDIN,
    });
    const liPdf = await pdfService.generateReportPdfBuffer(liOnly);
    assert.ok(liPdf.subarray(0, 5).toString("ascii") === "%PDF-");

    // Long combined report with many repos
    const manyRepos = Array.from({ length: 25 }, (_, i) => ({
      ...makeSampleGitHub("octocat").repositories[0],
      id: i + 10,
      name: `project-${i}`,
      description:
        "Long description explaining repository architecture, API endpoints, and developer tooling.",
    }));
    const combined = reportService.buildReport({
      profileId: "combined-long",
      github: { ...makeSampleGitHub("octocat"), repositories: manyRepos },
      linkedin: SAMPLE_LINKEDIN,
    });
    const combinedPdf = await pdfService.generateReportPdfBuffer(combined);
    assert.ok(combinedPdf.length > 4000);
  });

  it("streams downloadable PDF over GET /api/report/:profileId/pdf", async () => {
    const app = createApp();
    const server = app.listen(0);
    const address = server.address();
    if (!address || typeof address === "string") {
      server.close();
      throw new Error("Failed to bind test server");
    }

    const baseUrl = `http://127.0.0.1:${address.port}`;
    try {
      await fetch(`${baseUrl}/api/report/build`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: "pdf-smoke-user",
          github: makeSampleGitHub("pdfuser"),
        }),
      });

      const pdfRes = await fetch(`${baseUrl}/api/report/pdf-smoke-user/pdf`);
      assert.equal(pdfRes.status, 200);
      assert.equal(pdfRes.headers.get("content-type"), "application/pdf");
      assert.ok(
        pdfRes.headers
          .get("content-disposition")
          ?.includes("profilescope-report-pdfuser-dev.pdf"),
      );
      const buf = Buffer.from(await pdfRes.arrayBuffer());
      assert.equal(buf.subarray(0, 5).toString("ascii"), "%PDF-");

      const missingRes = await fetch(`${baseUrl}/api/report/does-not-exist/pdf`);
      assert.equal(missingRes.status, 404);
    } finally {
      server.close();
    }
  });
});

describe("M7 Profile Comparison", () => {
  it("compares GitHub vs GitHub, LinkedIn vs LinkedIn, and GitHub vs LinkedIn", async () => {
    const mockAi: AiProvider = {
      name: "mock-gemini",
      model: "gemini-2.5-flash",
      generateStructuredJson: async () =>
        JSON.stringify({
          keySimilarities: ["Both demonstrate TypeScript usage."],
          importantDifferences: ["Profile B includes Go and Kubernetes skills."],
          complementaryStrengths: ["Frontend/TypeScript and Cloud/Go pairing."],
          strongerEvidenceAreas: [
            {
              area: "Open Source Activity",
              profile: "Profile A",
              reasoning: "Public GitHub repositories with stars and forks.",
            },
          ],
          dataLimitations: ["LinkedIn skills are user-provided."],
        }),
    };

    const mockGitHubService = {
      getProfileAnalysis: async (username: string) =>
        makeSampleGitHub(username, username === "alice" ? 80 : 30, "TypeScript"),
    } as unknown as GitHubService;

    const compareService = new CompareService({
      githubService: mockGitHubService,
      aiProvider: mockAi,
      cacheTtlSeconds: 0,
    });

    // 1. GitHub vs GitHub
    const ghVsGh = await compareService.compareProfiles({
      profileA: { platform: "github", url: "https://github.com/alice" },
      profileB: { platform: "github", url: "https://github.com/bob" },
    });
    assert.equal(ghVsGh.githubComparison.comparable, true);
    assert.ok(ghVsGh.skillsComparison.commonSkills.includes("TypeScript"));
    assert.equal(ghVsGh.aiComparison.available, true);

    // 2. LinkedIn vs LinkedIn
    const liVsLi = await compareService.compareProfiles({
      profileA: { platform: "linkedin", linkedinData: SAMPLE_LINKEDIN },
      profileB: { platform: "linkedin", linkedinData: SAMPLE_LINKEDIN },
    });
    assert.equal(liVsLi.githubComparison.comparable, false);
    assert.equal(liVsLi.profileA.experience.rolesCount, 1);

    // 3. GitHub vs LinkedIn
    const ghVsLi = await compareService.compareProfiles({
      profileA: { platform: "github", url: "https://github.com/alice" },
      profileB: { platform: "linkedin", linkedinData: SAMPLE_LINKEDIN },
    });
    assert.equal(ghVsLi.githubComparison.comparable, false);
    assert.ok(ghVsLi.skillsComparison.commonSkills.includes("TypeScript"));
    assert.ok(ghVsLi.skillsComparison.uniqueToB.includes("Go"));
  });

  it("rejects invalid URLs and handles unconfigured AI gracefully", async () => {
    const failingAi: AiProvider = {
      name: "gemini",
      model: "gemini-2.5-flash",
      generateStructuredJson: async () => {
        throw new AppError(503, "AI_PROVIDER_NOT_CONFIGURED", "No key");
      },
    };
    const compareService = new CompareService({
      aiProvider: failingAi,
      cacheTtlSeconds: 0,
    });

    await assert.rejects(
      () =>
        compareService.compareProfiles({
          profileA: { platform: "github", url: "https://google.com/foo" },
          profileB: { platform: "github", url: "https://github.com/octocat" },
        }),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 400 &&
        err.code === "COMPARE_INVALID_GITHUB_URL",
    );

    // LinkedIn vs LinkedIn with failing AI still returns deterministic comparison
    const result = await compareService.compareProfiles({
      profileA: { platform: "linkedin", linkedinData: SAMPLE_LINKEDIN },
      profileB: { platform: "linkedin", linkedinData: SAMPLE_LINKEDIN },
    });
    assert.equal(result.aiComparison.available, false);
    assert.ok(result.skillsComparison.commonSkills.includes("Go"));
  });
});
