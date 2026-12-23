import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApp } from "../src/app.js";
import { LinkedInService } from "../src/services/linkedin.service.js";
import { AppError } from "../src/utils/api-response.js";

const SAMPLE_LINKEDIN_PDF_TEXT = `
Jane Doe
Staff Software Engineer at Example Corp
San Francisco, California
https://www.linkedin.com/in/janedoe

Summary
Building distributed systems and developer tools.

Top Skills
TypeScript
Node.js
PostgreSQL

Languages
English
Spanish

Certifications
AWS Certified Solutions Architect

Experience
Example Corp
Staff Software Engineer
Jan 2023 - Present
Leading backend architecture.

Previous Inc
Senior Engineer
Mar 2020 - Dec 2022
Built APIs and data pipelines.

Education
State University
B.S., Computer Science
2016 - 2020
`;

describe("LinkedInService", () => {
  it("extracts and normalizes multi-experience, education, skills, and certifications from PDF", async () => {
    const service = new LinkedInService({
      pdfParseFn: async () => ({
        text: SAMPLE_LINKEDIN_PDF_TEXT,
        numpages: 2,
      }),
    });

    const result = await service.importFromPdf(
      Buffer.from("%PDF-1.4 fake"),
      true,
    );

    assert.equal(result.basic.fullName, "Jane Doe");
    assert.equal(
      result.basic.profileUrl,
      "https://www.linkedin.com/in/janedoe",
    );
    assert.equal(result.experience.length, 2);
    assert.equal(result.experience[0].jobTitle, "Staff Software Engineer");
    assert.equal(result.experience[0].isCurrent, true);
    assert.equal(result.experience[1].jobTitle, "Senior Engineer");
    assert.equal(result.education.length, 1);
    assert.equal(result.education[0].institutionName, "State University");
    assert.deepEqual(result.skills, ["TypeScript", "Node.js", "PostgreSQL"]);
    assert.equal(result.certifications.length, 1);
    assert.equal(result.meta.source, "pdf_upload");
    assert.equal(result.meta.consentConfirmed, true);
  });

  it("rejects PDF import when user consent is not confirmed", async () => {
    const service = new LinkedInService({
      pdfParseFn: async () => ({ text: SAMPLE_LINKEDIN_PDF_TEXT, numpages: 1 }),
    });

    await assert.rejects(
      () => service.importFromPdf(Buffer.from("%PDF-1.4"), false),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 400 &&
        err.code === "LINKEDIN_CONSENT_REQUIRED",
    );
  });

  it("handles scanned or unreadable empty PDF text gracefully", async () => {
    const service = new LinkedInService({
      pdfParseFn: async () => ({ text: "   \n  ", numpages: 1 }),
    });

    await assert.rejects(
      () => service.importFromPdf(Buffer.from("%PDF-1.4"), true),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 422 &&
        err.code === "LINKEDIN_PDF_UNREADABLE",
    );
  });

  it("handles PDF parser errors gracefully", async () => {
    const service = new LinkedInService({
      pdfParseFn: async () => {
        throw new Error("Corrupted PDF stream");
      },
    });

    await assert.rejects(
      () => service.importFromPdf(Buffer.from("corrupted"), true),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 422 &&
        err.code === "LINKEDIN_PDF_PARSE_ERROR",
    );
  });

  it("normalizes manual import and preserves null for missing optional fields", () => {
    const service = new LinkedInService();
    const result = service.importFromManual({
      consent: true,
      basic: {
        fullName: "Alex Rivera",
        headline: "",
        profileUrl: null,
        location: "Remote",
      },
      skills: ["React", "TypeScript"],
    });

    assert.equal(result.basic.fullName, "Alex Rivera");
    assert.equal(result.basic.headline, null);
    assert.equal(result.basic.profileUrl, null);
    assert.equal(result.basic.location, "Remote");
    assert.deepEqual(result.skills, ["React", "TypeScript"]);
    assert.equal(result.meta.source, "manual_input");
  });

  it("reports unconfigured LinkedIn OAuth status cleanly", () => {
    const service = new LinkedInService();
    const status = service.getOAuthStatus();
    assert.equal(status.configured, false);
    assert.throws(
      () => service.getOAuthAuthorizeUrl("test-state"),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 503 &&
        err.code === "LINKEDIN_OAUTH_NOT_CONFIGURED",
    );
  });
});

describe("Express LinkedIn Routes", () => {
  it("validates file type, file size limit, manual import, and OAuth status over HTTP", async () => {
    const app = createApp();
    const server = app.listen(0);
    const address = server.address();
    if (!address || typeof address === "string") {
      server.close();
      throw new Error("Failed to bind test server");
    }

    const baseUrl = `http://127.0.0.1:${address.port}`;
    try {
      // 1. Invalid file type
      const badForm = new FormData();
      badForm.append(
        "file",
        new Blob(["hello"], { type: "text/plain" }),
        "resume.txt",
      );
      badForm.append("consent", "true");
      const badTypeRes = await fetch(`${baseUrl}/api/linkedin/import/pdf`, {
        method: "POST",
        body: badForm,
      });
      assert.equal(badTypeRes.status, 400);
      const badTypeJson = (await badTypeRes.json()) as {
        error: { code: string };
      };
      assert.equal(badTypeJson.error.code, "LINKEDIN_INVALID_FILE_TYPE");

      // 2. Oversized PDF (> 5 MB)
      const bigForm = new FormData();
      const bigBuffer = new Uint8Array(5 * 1024 * 1024 + 1024);
      bigForm.append(
        "file",
        new Blob([bigBuffer], { type: "application/pdf" }),
        "large.pdf",
      );
      bigForm.append("consent", "true");
      const bigRes = await fetch(`${baseUrl}/api/linkedin/import/pdf`, {
        method: "POST",
        body: bigForm,
      });
      assert.equal(bigRes.status, 413);
      const bigJson = (await bigRes.json()) as { error: { code: string } };
      assert.equal(bigJson.error.code, "LINKEDIN_PDF_TOO_LARGE");

      // 3. Manual import endpoint
      const manualRes = await fetch(`${baseUrl}/api/linkedin/import/manual`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consent: true,
          basic: { fullName: "Sam Lee" },
          skills: ["Go"],
        }),
      });
      assert.equal(manualRes.status, 200);
      const manualJson = (await manualRes.json()) as {
        success: boolean;
        data: { basic: { fullName: string } };
      };
      assert.equal(manualJson.success, true);
      assert.equal(manualJson.data.basic.fullName, "Sam Lee");

      // 4. OAuth status endpoint
      const oauthRes = await fetch(`${baseUrl}/api/linkedin/oauth/status`);
      assert.equal(oauthRes.status, 200);
      const oauthJson = (await oauthRes.json()) as {
        success: boolean;
        data: { configured: boolean };
      };
      assert.equal(oauthJson.success, true);
      assert.equal(oauthJson.data.configured, false);
    } finally {
      server.close();
    }
  });
});
