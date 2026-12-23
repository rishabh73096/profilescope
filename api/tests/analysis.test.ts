import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApp } from "../src/app.js";
import type { AiProvider } from "../src/services/ai/ai-provider.interface.js";
import { buildAnalysisEvidence } from "../src/services/analysis-evidence.builder.js";
import { AnalysisService } from "../src/services/analysis.service.js";
import { AppError } from "../src/utils/api-response.js";
import type { AnalysisRequestInput } from "../src/validators/analysis.validator.js";

const VALID_AI_OUTPUT = {
  overview: {
    summary: "Evidence-backed summary based on available profile records.",
    professionalPositioning: "Backend and full-stack software engineer.",
    mainTechnicalFocus: "TypeScript, Node.js, and REST APIs.",
    experienceOverview: "Demonstrated engineering roles in user-provided history.",
    developerProfileOverview: "Maintains original TypeScript repositories.",
    primaryFocus: ["Backend Systems", "TypeScript"],
  },
  skillsAssessment: [
    {
      name: "TypeScript",
      category: "Programming Languages",
      assessment: "Strong Evidence",
      confidence: "High",
      evidenceSources: ["GitHub Repositories", "LinkedIn Skills"],
      evidence: ["Used as primary language across 2 original repositories."],
      reasoning: "Consistent usage across multiple original repositories.",
    },
    {
      name: "Kubernetes",
      category: "Cloud and DevOps",
      assessment: "Not Enough Evidence",
      confidence: "Low",
      evidenceSources: ["LinkedIn Skills"],
      evidence: ["Listed in user-provided skills without supporting project metadata."],
      reasoning: "Listed without project or repository corroboration.",
    },
  ],
  projectAnalysis: [
    {
      name: "core-api",
      source: "github",
      overview: "REST API service repository.",
      technologiesUsed: ["TypeScript", "Node.js"],
      mainFunctionality: "Provides backend endpoints per repository description.",
      technicalComplexity: "Moderate based on repository metadata.",
      developmentPatterns: ["Modular TypeScript architecture"],
      potentialChallenges: ["API rate limiting and validation"],
      evidence: ["Repository description and TypeScript language metadata."],
      metadataOnlyNote:
        "Analysis is based on repository metadata and description rather than full source code inspection.",
    },
  ],
  experienceAnalysis: {
    summary: "Progressive backend engineering responsibilities.",
    careerProgression: ["Senior Engineer at Example Corp"],
    roleTransitions: ["Transitioned into backend architecture ownership."],
    technologiesByRole: [
      {
        role: "Senior Engineer",
        company: "Example Corp",
        technologies: ["TypeScript", "PostgreSQL"],
      },
    ],
    demonstratedResponsibilities: ["API design and service reliability"],
    evidenceBackedAchievements: ["Led backend API delivery per user-provided history."],
  },
  strengths: [
    {
      title: "Consistent TypeScript & Backend Focus",
      description: "Multiple original repositories and role descriptions align around backend TypeScript.",
      evidence: ["core-api repository", "Senior Engineer role"],
    },
  ],
  improvementAreas: [
    {
      area: "Corroborate Cloud/DevOps Skills",
      reasoning: "Kubernetes appears only in self-listed skills without repository metadata.",
      suggestedAction: "Publish infrastructure-as-code or deployment examples.",
    },
  ],
  careerInsights: {
    suggestedRoles: ["Senior Backend Engineer", "Full-Stack TypeScript Engineer"],
    technicalDirections: ["Distributed API Systems"],
    recommendedSkills: ["Observability", "Container Orchestration"],
    projectIdeas: ["Open-source API rate-limiter middleware"],
    nextLearningSteps: ["Document architecture decisions in repository READMEs."],
  },
  limitations: [
    "GitHub analysis is based on repository metadata rather than full source code.",
  ],
};

const SAMPLE_GITHUB = {
  profile: {
    username: "octocat",
    name: "The Octocat",
    bio: "Developer",
    company: "@github",
    location: "SF",
    website: null,
    followers: 100,
    following: 5,
    publicRepos: 2,
  },
  repositories: [
    {
      name: "core-api",
      description: "TypeScript REST API service",
      language: "TypeScript",
      stargazersCount: 20,
      forksCount: 4,
      topics: ["typescript", "api"],
      fork: false,
      archived: false,
      updatedAt: "2026-12-01T00:00:00Z",
    },
  ],
  languages: { totalBytes: { TypeScript: 12000 } },
  recentEvents: [
    { type: "PushEvent", repoName: "octocat/core-api", createdAt: "2026-12-10T00:00:00Z" },
  ],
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
      jobTitle: "Senior Engineer",
      companyName: "Example Corp",
      startDate: "Jan 2022",
      endDate: null,
      isCurrent: true,
      description: "Led TypeScript and PostgreSQL APIs.",
    },
  ],
  education: [],
  skills: ["TypeScript", "Kubernetes"],
  certifications: [],
  additional: {
    languages: ["English"],
    volunteerExperience: [],
    projects: [],
    publications: [],
    courses: [],
    awards: [],
    recommendations: [],
  },
  meta: {
    source: "pdf_upload" as const,
    importedAt: "2026-12-23T10:00:00Z",
    consentConfirmed: true,
    warnings: [],
  },
};

function createMockProvider(
  responseText: string | (() => Promise<string>),
): AiProvider {
  return {
    name: "mock-gemini",
    model: "gemini-2.5-flash",
    generateStructuredJson: async () =>
      typeof responseText === "function" ? responseText() : responseText,
  };
}

describe("AnalysisService & Evidence Builder", () => {
  it("supports GitHub-only analysis and tracks missing LinkedIn info", async () => {
    const service = new AnalysisService({
      provider: createMockProvider(JSON.stringify(VALID_AI_OUTPUT)),
      cacheTtlSeconds: 60,
    });

    const result = await service.analyzeProfile({ github: SAMPLE_GITHUB });
    assert.equal(result.meta.mode, "github_only");
    assert.equal(result.evidenceAndSources.githubAvailable, true);
    assert.equal(result.evidenceAndSources.linkedinAvailable, false);
    assert.ok(result.evidenceAndSources.verifiedSources.length >= 1);
    assert.ok(
      result.evidenceAndSources.missingInformation.some((m) =>
        m.includes("LinkedIn"),
      ),
    );
  });

  it("supports LinkedIn-only analysis and tracks missing GitHub info", async () => {
    const service = new AnalysisService({
      provider: createMockProvider(JSON.stringify(VALID_AI_OUTPUT)),
      cacheTtlSeconds: 0,
    });

    const result = await service.analyzeProfile({ linkedin: SAMPLE_LINKEDIN });
    assert.equal(result.meta.mode, "linkedin_only");
    assert.equal(result.evidenceAndSources.githubAvailable, false);
    assert.equal(result.evidenceAndSources.linkedinAvailable, true);
    assert.ok(result.evidenceAndSources.userProvidedSources.length >= 1);
  });

  it("supports combined GitHub + LinkedIn analysis and caches repeated requests", async () => {
    let callCount = 0;
    const service = new AnalysisService({
      provider: createMockProvider(async () => {
        callCount += 1;
        return JSON.stringify(VALID_AI_OUTPUT);
      }),
      cacheTtlSeconds: 60,
    });

    const first = await service.analyzeProfile({
      github: SAMPLE_GITHUB,
      linkedin: SAMPLE_LINKEDIN,
    });
    const second = await service.analyzeProfile({
      github: SAMPLE_GITHUB,
      linkedin: SAMPLE_LINKEDIN,
    });

    assert.equal(first.meta.mode, "combined");
    assert.equal(first.meta.cached, false);
    assert.equal(second.meta.cached, true);
    assert.equal(callCount, 1);
  });

  it("rejects empty profile data with 400 validation error", async () => {
    const service = new AnalysisService({
      provider: createMockProvider(JSON.stringify(VALID_AI_OUTPUT)),
    });

    await assert.rejects(
      () => service.analyzeProfile({}),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 400 &&
        err.code === "ANALYSIS_VALIDATION_ERROR",
    );
  });

  it("compacts large repository collections to top 12 prioritized repos", () => {
    const manyRepos = Array.from({ length: 120 }, (_, i) => ({
      name: `repo-${i}`,
      description: `Repo ${i} description`,
      language: "TypeScript",
      stargazersCount: i,
      forksCount: 0,
      topics: [],
      fork: false,
      archived: false,
      updatedAt: "2026-12-01T00:00:00Z",
    }));

    const prepared = buildAnalysisEvidence({
      github: {
        ...SAMPLE_GITHUB,
        repositories: manyRepos,
      },
      options: { refresh: false },
    } as AnalysisRequestInput);

    const gh = prepared.compactPayload.github as {
      prioritizedRepositories: unknown[];
      repositorySummary: { analyzedCount: number };
    };
    assert.equal(gh.repositorySummary.analyzedCount, 120);
    assert.equal(gh.prioritizedRepositories.length, 12);
  });

  it("throws 502 on malformed AI JSON", async () => {
    const service = new AnalysisService({
      provider: createMockProvider("{not-valid-json"),
      cacheTtlSeconds: 0,
    });

    await assert.rejects(
      () => service.analyzeProfile({ github: SAMPLE_GITHUB }),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 502 &&
        err.code === "AI_INVALID_RESPONSE",
    );
  });

  it("throws 502 when AI JSON fails Zod schema validation", async () => {
    const service = new AnalysisService({
      provider: createMockProvider(JSON.stringify({ overview: { summary: "incomplete" } })),
      cacheTtlSeconds: 0,
    });

    await assert.rejects(
      () => service.analyzeProfile({ github: SAMPLE_GITHUB }),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 502 &&
        err.code === "AI_RESPONSE_VALIDATION_FAILED",
    );
  });

  it("handles AI provider failure gracefully", async () => {
    const failingProvider: AiProvider = {
      name: "gemini",
      model: "gemini-2.5-flash",
      generateStructuredJson: async () => {
        throw new AppError(
          503,
          "AI_PROVIDER_NOT_CONFIGURED",
          "Gemini API key is not configured.",
        );
      },
    };
    const service = new AnalysisService({
      provider: failingProvider,
      cacheTtlSeconds: 0,
    });

    await assert.rejects(
      () => service.analyzeProfile({ github: SAMPLE_GITHUB }),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 503 &&
        err.code === "AI_PROVIDER_NOT_CONFIGURED",
    );
  });
});

describe("Express Analysis Route", () => {
  it("returns 400 when neither github nor linkedin data is provided", async () => {
    const app = createApp();
    const server = app.listen(0);
    const address = server.address();
    if (!address || typeof address === "string") {
      server.close();
      throw new Error("Failed to bind test server");
    }

    try {
      const res = await fetch(
        `http://127.0.0.1:${address.port}/api/analysis/profile`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        },
      );
      assert.equal(res.status, 400);
      const body = (await res.json()) as {
        success: boolean;
        error: { code: string };
      };
      assert.equal(body.success, false);
      assert.equal(body.error.code, "ANALYSIS_VALIDATION_ERROR");
    } finally {
      server.close();
    }
  });
});
