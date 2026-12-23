import assert from "node:assert/strict";
import { describe, it } from "node:test";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";
import { env } from "../src/config/env.js";
import { createDatabase } from "../src/db/database.js";
import { AuthService } from "../src/services/auth.service.js";
import { EmailService } from "../src/services/email.service.js";
import { PersistenceService } from "../src/services/persistence.service.js";
import { UnifiedReportService } from "../src/services/unified-report.service.js";
import { AppError } from "../src/utils/api-response.js";

describe("M8 AuthService & Security", () => {
  it("registers user, prevents duplicate email, logs in, refreshes, and revokes on logout", async () => {
    const testDb = createDatabase(":memory:");
    const auth = new AuthService(testDb, new EmailService());

    const reg = await auth.register({
      name: "Alice Developer",
      email: "alice@example.com",
      password: "StrongPassword123",
      confirmPassword: "StrongPassword123",
    });

    assert.equal(reg.user.email, "alice@example.com");
    assert.equal("passwordHash" in reg.user, false);
    assert.equal("password_hash" in reg.user, false);

    // Duplicate email rejected
    await assert.rejects(
      () =>
        auth.register({
          name: "Alice Clone",
          email: "ALICE@example.com",
          password: "StrongPassword123",
          confirmPassword: "StrongPassword123",
        }),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 409 &&
        err.code === "AUTH_EMAIL_EXISTS",
    );

    // Incorrect password rejected
    await assert.rejects(
      () =>
        auth.login({
          email: "alice@example.com",
          password: "WrongPassword",
        }),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 401 &&
        err.code === "AUTH_INVALID_CREDENTIALS",
    );

    // Valid login & refresh rotation
    const loggedIn = await auth.login({
      email: "alice@example.com",
      password: "StrongPassword123",
    });
    const refreshed = await auth.refreshSession(loggedIn.refreshToken);
    assert.equal(refreshed.user.id, reg.user.id);

    // Old refresh token is now revoked
    await assert.rejects(
      () => auth.refreshSession(loggedIn.refreshToken),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 401 &&
        err.code === "AUTH_REFRESH_REVOKED",
    );

    // Logout revokes new refresh token
    await auth.logout(refreshed.refreshToken);
    await assert.rejects(
      () => auth.refreshSession(refreshed.refreshToken),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 401 &&
        err.code === "AUTH_REFRESH_REVOKED",
    );
  });

  it("handles password reset tokens and prevents reuse", async () => {
    const testDb = createDatabase(":memory:");
    const auth = new AuthService(testDb, new EmailService());

    await auth.register({
      name: "Bob Builder",
      email: "bob@example.com",
      password: "OldPassword123",
      confirmPassword: "OldPassword123",
    });

    const prevNodeEnv = env.nodeEnv;
    env.nodeEnv = "test";
    const resetReq = await auth.requestPasswordReset({
      email: "bob@example.com",
    });
    env.nodeEnv = prevNodeEnv;

    assert.equal(resetReq.emailConfigured, false);
    assert.ok(resetReq.devResetToken);

    await auth.resetPassword({
      token: resetReq.devResetToken!,
      password: "NewPassword456",
      confirmPassword: "NewPassword456",
    });

    // Reusing token fails
    await assert.rejects(
      () =>
        auth.resetPassword({
          token: resetReq.devResetToken!,
          password: "AnotherPassword789",
          confirmPassword: "AnotherPassword789",
        }),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 400 &&
        err.code === "AUTH_RESET_TOKEN_INVALID",
    );

    // Can log in with new password
    const loginRes = await auth.login({
      email: "bob@example.com",
      password: "NewPassword456",
    });
    assert.equal(loginRes.user.email, "bob@example.com");
  });
});

describe("M8 Persistence & Ownership Enforcement", () => {
  it("enforces strict ownership across profiles, reports, PDFs, comparisons, and cascading account deletion", async () => {
    const testDb = createDatabase(":memory:");
    const auth = new AuthService(testDb, new EmailService());
    const persistence = new PersistenceService(testDb);
    const reportService = new UnifiedReportService();

    const userA = await auth.register({
      name: "User A",
      email: "a@example.com",
      password: "Password123",
      confirmPassword: "Password123",
    });
    const userB = await auth.register({
      name: "User B",
      email: "b@example.com",
      password: "Password123",
      confirmPassword: "Password123",
    });

    // User A saves GitHub-only, LinkedIn-only, and combined profiles
    const savedProfileA = await persistence.saveProfile(userA.user.id, {
      displayName: "Octocat",
      githubUrl: "https://github.com/octocat",
      availablePlatforms: ["github"],
    });
    // Saving same GitHub URL again updates instead of duplicating
    const savedProfileADedupe = await persistence.saveProfile(userA.user.id, {
      displayName: "Octocat Updated",
      githubUrl: "https://github.com/octocat",
      availablePlatforms: ["github"],
    });
    assert.equal(savedProfileA.id, savedProfileADedupe.id);
    assert.equal(savedProfileADedupe.displayName, "Octocat Updated");

    const unified = reportService.buildReport({
      profileId: "github-octocat",
      github: {
        profile: {
          username: "octocat",
          id: 1,
          name: "Octocat",
          avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
          bio: null,
          company: null,
          location: null,
          website: null,
          email: null,
          twitterUsername: null,
          profileUrl: "https://github.com/octocat",
          followers: 10,
          following: 1,
          publicRepos: 0,
          publicGists: 0,
          createdAt: "2020-01-01T00:00:00Z",
          updatedAt: "2026-01-01T00:00:00Z",
        },
        repositories: [],
        repositoryPagination: {
          page: 1,
          perPage: 100,
          includeForks: true,
          totalReturned: 0,
          forksExcludedCount: 0,
        },
        languages: { byRepository: {}, totalBytes: {} },
        recentEvents: [],
        meta: {
          source: "github",
          fetchedAt: "2026-12-23T12:00:00Z",
          cached: false,
          rateLimit: { limit: 60, remaining: 59, resetAt: null, authenticated: false },
          dataAvailability: {
            profile: "available",
            repositories: "empty",
            languages: "empty",
            events: "empty",
            warnings: [],
          },
        },
      },
    });

    const savedReportA = await persistence.saveReport(userA.user.id, {
      savedProfileId: savedProfileA.id,
      title: "Octocat Report",
      profileName: "Octocat",
      reportType: "github_only",
      reportPayload: unified,
    });

    const savedCompA = await persistence.saveComparison(userA.user.id, {
      profileALabel: "Alice",
      profileBLabel: "Bob",
      comparisonPayload: { comparedAt: "2026-12-23T12:00:00Z" },
    });

    // User A can export PDF
    const { pdfBuffer } = await persistence.exportSavedReportPdf(
      userA.user.id,
      savedReportA.id,
    );
    assert.equal(pdfBuffer.subarray(0, 5).toString("ascii"), "%PDF-");

    // User B CANNOT access, download, or delete any of User A's records
    await assert.rejects(
      () => persistence.getSavedProfile(userB.user.id, savedProfileA.id),
      (err: unknown) => err instanceof AppError && err.statusCode === 404,
    );
    await assert.rejects(
      () => persistence.getSavedReport(userB.user.id, savedReportA.id),
      (err: unknown) => err instanceof AppError && err.statusCode === 404,
    );
    await assert.rejects(
      () => persistence.exportSavedReportPdf(userB.user.id, savedReportA.id),
      (err: unknown) => err instanceof AppError && err.statusCode === 404,
    );
    await assert.rejects(
      () => persistence.deleteSavedComparison(userB.user.id, savedCompA.id),
      (err: unknown) => err instanceof AppError && err.statusCode === 404,
    );

    // User A activity recorded
    const activity = await persistence.listUserActivity(userA.user.id);
    assert.ok(activity.length >= 4);

    // Deleting User A cascades all records
    await auth.deleteAccount(userA.user.id);
    assert.equal((await persistence.listSavedProfiles(userA.user.id)).total, 0);
    assert.equal((await persistence.listSavedReports(userA.user.id)).total, 0);
    assert.equal((await persistence.listSavedComparisons(userA.user.id)).total, 0);
  });
});

describe("Express Protected Routes", () => {
  it("returns 401 for unauthenticated requests to protected endpoints and rejects expired tokens", async () => {
    const app = createApp();
    const server = app.listen(0);
    const address = server.address();
    if (!address || typeof address === "string") {
      server.close();
      throw new Error("Failed to bind test server");
    }

    const baseUrl = `http://127.0.0.1:${address.port}`;
    try {
      const meRes = await fetch(`${baseUrl}/api/auth/me`);
      assert.equal(meRes.status, 401);

      const profilesRes = await fetch(`${baseUrl}/api/saved-profiles`);
      assert.equal(profilesRes.status, 401);

      const expiredToken = jwt.sign(
        { sub: "user-123", email: "x@example.com" },
        env.jwtAccessSecret,
        { expiresIn: -10 },
      );
      const expiredRes = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { Authorization: `Bearer ${expiredToken}` },
      });
      assert.equal(expiredRes.status, 401);
      const expiredJson = (await expiredRes.json()) as {
        error: { code: string };
      };
      assert.equal(expiredJson.error.code, "AUTH_TOKEN_EXPIRED");
    } finally {
      server.close();
    }
  });
});
