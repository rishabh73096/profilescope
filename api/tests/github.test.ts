import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApp } from "../src/app.js";
import { GitHubService } from "../src/services/github.service.js";
import { AppError } from "../src/utils/api-response.js";
import {
  repositoriesQuerySchema,
  usernameParamSchema,
} from "../src/validators/github.validator.js";

function jsonResponse(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "x-ratelimit-limit": "60",
      "x-ratelimit-remaining": "59",
      "x-ratelimit-reset": "1766500000",
      ...headers,
    },
  });
}

const SAMPLE_USER_RAW = {
  login: "octocat",
  id: 583231,
  avatar_url: "https://avatars.githubusercontent.com/u/583231?v=4",
  html_url: "https://github.com/octocat",
  name: "The Octocat",
  company: "@github",
  blog: "https://github.blog",
  location: "San Francisco",
  email: null,
  bio: "GitHub mascot",
  twitter_username: null,
  public_repos: 8,
  public_gists: 8,
  followers: 15000,
  following: 9,
  created_at: "2011-01-25T18:44:36Z",
  updated_at: "2026-01-01T00:00:00Z",
};

const SAMPLE_REPOS_RAW = [
  {
    id: 1,
    name: "Spoon-Knife",
    full_name: "octocat/Spoon-Knife",
    description: "This repo is for demonstration purposes only.",
    html_url: "https://github.com/octocat/Spoon-Knife",
    homepage: null,
    language: "HTML",
    stargazers_count: 12000,
    forks_count: 140000,
    watchers_count: 12000,
    open_issues_count: 10,
    size: 1024,
    topics: ["demo"],
    fork: false,
    archived: false,
    created_at: "2011-01-27T19:30:43Z",
    updated_at: "2026-01-02T00:00:00Z",
    pushed_at: "2026-01-02T00:00:00Z",
    license: { key: "mit", name: "MIT License", spdx_id: "MIT" },
  },
  {
    id: 2,
    name: "forked-demo",
    full_name: "octocat/forked-demo",
    description: "A forked repo",
    html_url: "https://github.com/octocat/forked-demo",
    homepage: null,
    language: "TypeScript",
    stargazers_count: 5,
    forks_count: 1,
    watchers_count: 5,
    open_issues_count: 0,
    size: 120,
    topics: [],
    fork: true,
    archived: false,
    created_at: "2020-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
    pushed_at: "2025-01-01T00:00:00Z",
    license: null,
  },
];

describe("GitHub Validators", () => {
  it("1. accepts valid GitHub usernames", () => {
    assert.equal(usernameParamSchema.safeParse({ username: "octocat" }).success, true);
    assert.equal(
      usernameParamSchema.safeParse({ username: "vercel-labs" }).success,
      true,
    );
  });

  it("2. rejects invalid GitHub usernames", () => {
    assert.equal(
      usernameParamSchema.safeParse({ username: "-leading-hyphen" }).success,
      false,
    );
    assert.equal(
      usernameParamSchema.safeParse({ username: "bad/path" }).success,
      false,
    );
    assert.equal(
      usernameParamSchema.safeParse({ username: "double--hyphen" }).success,
      false,
    );
  });

  it("8. rejects invalid pagination query parameters", () => {
    assert.equal(
      repositoriesQuerySchema.safeParse({ page: "0", per_page: "10" }).success,
      false,
    );
    assert.equal(
      repositoriesQuerySchema.safeParse({ page: "1", per_page: "101" }).success,
      false,
    );
    assert.equal(
      repositoriesQuerySchema.safeParse({ page: "1", per_page: "20" }).success,
      true,
    );
  });
});

describe("GitHubService", () => {
  it("3. returns normalized profile, non-forked repositories, languages, and events", async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.endsWith("/users/octocat")) {
        return jsonResponse(SAMPLE_USER_RAW);
      }
      if (url.includes("/users/octocat/repos")) {
        return jsonResponse(SAMPLE_REPOS_RAW);
      }
      if (url.endsWith("/repos/octocat/Spoon-Knife/languages")) {
        return jsonResponse({ HTML: 4200, CSS: 1200 });
      }
      if (url.includes("/users/octocat/events/public")) {
        return jsonResponse([
          {
            id: "evt-1",
            type: "PushEvent",
            public: true,
            created_at: "2026-01-03T10:00:00Z",
            repo: { id: 1, name: "octocat/Spoon-Knife" },
            payload: { size: 2 },
          },
        ]);
      }
      return jsonResponse({ message: "Not Found" }, 404);
    };

    const service = new GitHubService({ fetchFn: mockFetch, cacheTtlSeconds: 0 });
    const result = await service.getProfileAnalysis("octocat");

    assert.equal(result.profile.username, "octocat");
    assert.equal(result.profile.name, "The Octocat");
    assert.equal(result.repositories.length, 1);
    assert.equal(result.repositoryPagination.forksExcludedCount, 1);
    assert.deepEqual(result.languages.totalBytes, { HTML: 4200, CSS: 1200 });
    assert.equal(result.recentEvents.length, 1);
    assert.equal(result.meta.source, "github");
    assert.equal(result.meta.dataAvailability.profile, "available");
    assert.equal(result.meta.dataAvailability.repositories, "available");
  });

  it("4. throws 404 AppError when GitHub profile is not found", async () => {
    const mockFetch: typeof fetch = async () =>
      jsonResponse({ message: "Not Found" }, 404);

    const service = new GitHubService({ fetchFn: mockFetch, cacheTtlSeconds: 0 });

    await assert.rejects(
      () => service.getProfileAnalysis("nonexistent-user-xyz"),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 404 &&
        err.code === "GITHUB_PROFILE_NOT_FOUND",
    );
  });

  it("5. handles empty repository list gracefully", async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.endsWith("/users/emptydev")) {
        return jsonResponse({ ...SAMPLE_USER_RAW, login: "emptydev", public_repos: 0 });
      }
      if (url.includes("/users/emptydev/repos")) {
        return jsonResponse([]);
      }
      if (url.includes("/users/emptydev/events/public")) {
        return jsonResponse([]);
      }
      return jsonResponse({}, 404);
    };

    const service = new GitHubService({ fetchFn: mockFetch, cacheTtlSeconds: 0 });
    const result = await service.getProfileAnalysis("emptydev");

    assert.deepEqual(result.repositories, []);
    assert.equal(result.meta.dataAvailability.repositories, "empty");
    assert.equal(result.meta.dataAvailability.languages, "empty");
    assert.equal(result.meta.dataAvailability.events, "empty");
  });

  it("6. throws 429 AppError when GitHub rate limit is exceeded", async () => {
    const mockFetch: typeof fetch = async () =>
      jsonResponse(
        { message: "API rate limit exceeded" },
        403,
        { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1766503600" },
      );

    const service = new GitHubService({ fetchFn: mockFetch, cacheTtlSeconds: 0 });

    await assert.rejects(
      () => service.getProfileAnalysis("octocat"),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 429 &&
        err.code === "GITHUB_RATE_LIMIT_EXCEEDED",
    );
  });

  it("7. throws 504 AppError on network timeout", async () => {
    const mockFetch: typeof fetch = async () => {
      const abortError = new Error("The operation was aborted");
      abortError.name = "AbortError";
      throw abortError;
    };

    const service = new GitHubService({ fetchFn: mockFetch, cacheTtlSeconds: 0 });

    await assert.rejects(
      () => service.getProfileAnalysis("octocat"),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 504 &&
        err.code === "GITHUB_REQUEST_TIMEOUT",
    );
  });

  it("9. preserves null values for missing optional profile fields", async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.endsWith("/users/minimal")) {
        return jsonResponse({
          ...SAMPLE_USER_RAW,
          login: "minimal",
          name: null,
          company: null,
          blog: "",
          location: null,
          email: null,
          bio: null,
          twitter_username: null,
        });
      }
      if (url.includes("/repos")) return jsonResponse([]);
      if (url.includes("/events/public")) return jsonResponse([]);
      return jsonResponse({}, 404);
    };

    const service = new GitHubService({ fetchFn: mockFetch, cacheTtlSeconds: 0 });
    const result = await service.getProfileAnalysis("minimal");

    assert.equal(result.profile.name, null);
    assert.equal(result.profile.company, null);
    assert.equal(result.profile.website, null);
    assert.equal(result.profile.location, null);
    assert.equal(result.profile.email, null);
    assert.equal(result.profile.bio, null);
    assert.equal(result.profile.twitterUsername, null);
  });

  it("10. handles partial failure when events or languages fail", async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.endsWith("/users/octocat")) {
        return jsonResponse(SAMPLE_USER_RAW);
      }
      if (url.includes("/users/octocat/repos")) {
        return jsonResponse(SAMPLE_REPOS_RAW);
      }
      if (url.endsWith("/repos/octocat/Spoon-Knife/languages")) {
        return jsonResponse({ message: "Service Unavailable" }, 503);
      }
      if (url.includes("/users/octocat/events/public")) {
        return jsonResponse({ message: "Internal Error" }, 500);
      }
      return jsonResponse({}, 404);
    };

    const service = new GitHubService({ fetchFn: mockFetch, cacheTtlSeconds: 0 });
    const result = await service.getProfileAnalysis("octocat");

    assert.equal(result.profile.username, "octocat");
    assert.equal(result.repositories.length, 1);
    assert.equal(result.meta.dataAvailability.languages, "unavailable");
    assert.equal(result.meta.dataAvailability.events, "unavailable");
    assert.ok(result.meta.dataAvailability.warnings.length >= 2);
  });
});

describe("Express GitHub Routes", () => {
  it("returns 400 on invalid username and invalid pagination over HTTP", async () => {
    const app = createApp();
    const server = app.listen(0);
    const address = server.address();
    if (!address || typeof address === "string") {
      server.close();
      throw new Error("Failed to bind test server");
    }

    const baseUrl = `http://127.0.0.1:${address.port}`;
    try {
      const invalidUserRes = await fetch(`${baseUrl}/api/github/-bad-user-`);
      assert.equal(invalidUserRes.status, 400);
      const invalidUserBody = (await invalidUserRes.json()) as {
        success: boolean;
        error: { code: string };
      };
      assert.equal(invalidUserBody.success, false);
      assert.equal(invalidUserBody.error.code, "GITHUB_INVALID_USERNAME");

      const invalidPageRes = await fetch(
        `${baseUrl}/api/github/octocat/repositories?per_page=999`,
      );
      assert.equal(invalidPageRes.status, 400);
      const invalidPageBody = (await invalidPageRes.json()) as {
        success: boolean;
        error: { code: string };
      };
      assert.equal(invalidPageBody.success, false);
      assert.equal(invalidPageBody.error.code, "VALIDATION_ERROR");
    } finally {
      server.close();
    }
  });
});
