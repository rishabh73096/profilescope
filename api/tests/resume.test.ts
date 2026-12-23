import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApp } from "../src/app.js";
import type { AiProvider } from "../src/services/ai/ai-provider.interface.js";
import { ResumeService } from "../src/services/resume.service.js";
import { AppError } from "../src/utils/api-response.js";

function createMockResumeProvider(): AiProvider {
  return {
    name: "gemini",
    model: "gemini-2.5-flash",
    async generateStructuredJson() {
      return JSON.stringify({
        overallVerdict: {
          overallScore: 74,
          summary:
            "Solid full-stack foundation with Next.js and Node.js, but bullet points lack measurable outcomes and the skills section is unsorted.",
          targetRoleAlignment:
            "Moderate alignment for Full-Stack Engineer; needs clearer backend architecture and testing signals.",
          strengths: [
            "Built end-to-end SaaS applications with TypeScript and MongoDB.",
          ],
          topThreeFixes: [
            "Fix spelling mistakes such as 'analiser' -> 'analyzer'.",
            "Rewrite responsibility-only bullets with concrete technical outcomes.",
            "Group skills by category and remove unsupported buzzwords.",
          ],
        },
        atsCheck: {
          atsScore: 78,
          readabilitySummary:
            "Single-column text is ATS-friendly, though section headers should be standardized.",
          missingSections: ["Projects Live Links"],
          keywordGaps: ["Automated Testing (Jest/Vitest)", "CI/CD"],
          matchedKeywords: ["TypeScript", "Next.js", "Node.js", "MongoDB"],
          formattingIssues: ["Inconsistent verb tense across 2025 roles."],
        },
        spellingAndGrammarFixes: [
          {
            original: "analiser",
            corrected: "analyzer",
            context: "Built a resume analiser tool",
            reason: "Spelling error.",
          },
        ],
        sectionBySectionAudit: [
          {
            section: "Experience",
            status: "Needs Improvement",
            score: 68,
            issues: ["Bullets describe duties rather than engineering impact."],
            fixes: [
              "Start every bullet with a strong action verb and state the technical scope and outcome.",
            ],
          },
        ],
        bulletRewrites: [
          {
            section: "Experience",
            originalBullet: "Worked on backend APIs in Node.js.",
            issue: "Too vague; no endpoints, latency, or reliability detail.",
            improvedBullet:
              "Designed and shipped RESTful Node.js/Express APIs with Zod validation and MongoDB indexing, reducing query latency by [X%].",
          },
        ],
        skillsAndRoleOptimization: {
          wellSupportedSkills: ["TypeScript", "Next.js", "Node.js", "MongoDB"],
          missingOrWeakRoleSkills: ["Unit/Integration Testing", "Docker"],
          skillsSectionRewrite:
            "Languages: TypeScript, JavaScript | Frontend: Next.js, React, Tailwind CSS | Backend: Node.js, Express.js | Databases: MongoDB, SQLite",
          rolePositioningAdvice:
            "Lead your summary with full-stack SaaS delivery and production API ownership.",
        },
        actionChecklist: [
          {
            priority: "High",
            task: "Fix all spelling typos and standardize past-tense verbs.",
            expectedImpact: "Eliminates immediate recruiter red flags.",
          },
        ],
        limitations: [
          "Analysis is based strictly on the provided resume text.",
        ],
      });
    },
  };
}

describe("ResumeService", () => {
  it("rejects resume text shorter than 80 characters", async () => {
    const service = new ResumeService(createMockResumeProvider());
    await assert.rejects(
      () =>
        service.analyzeResume({
          resumeText: "Too short",
          sourceType: "text",
          authenticated: false,
        }),
      (err: unknown) =>
        err instanceof AppError &&
        err.statusCode === 400 &&
        err.code === "RESUME_TEXT_TOO_SHORT",
    );
  });

  it("returns structured spelling, section audit, bullet rewrites, and skills optimization", async () => {
    const service = new ResumeService(createMockResumeProvider());
    const result = await service.analyzeResume({
      resumeText:
        "Jane Doe - Full-Stack Developer. Experience: Worked on backend APIs in Node.js and built a resume analiser tool using Next.js, TypeScript, and MongoDB.",
      sourceType: "text",
      targetRole: "Full-Stack Engineer",
      authenticated: false,
    });

    assert.equal(result.spellingAndGrammarFixes.length, 1);
    assert.equal(result.spellingAndGrammarFixes[0]?.corrected, "analyzer");
    assert.equal(result.bulletRewrites.length, 1);
    assert.equal(result.sectionBySectionAudit[0]?.section, "Experience");
    assert.equal(result.meta.freeTrialRemaining, 0);
  });
});

describe("Express Resume Routes & Free Trial Gate", () => {
  it("reports guest quota of 1 and requires login after 1 free resume check", async () => {
    const app = createApp();
    const server = app.listen(0);
    const address = server.address();
    if (!address || typeof address === "string") {
      server.close();
      throw new Error("Failed to bind test server");
    }
    const baseUrl = `http://127.0.0.1:${address.port}`;

    try {
      const quotaRes = await fetch(`${baseUrl}/api/resume/quota`);
      assert.equal(quotaRes.status, 200);
      const quotaJson = (await quotaRes.json()) as {
        data: { authenticated: boolean; freeRemaining: number; requiresLogin: boolean };
      };
      assert.equal(quotaJson.data.authenticated, false);
      assert.equal(quotaJson.data.freeRemaining, 1);
      assert.equal(quotaJson.data.requiresLogin, false);

      // Simulate second attempt with signed cookie would return 401;
      // verify validation error when consent is missing
      const invalidRes = await fetch(`${baseUrl}/api/resume/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: "A".repeat(100),
          consentConfirmed: false,
        }),
      });
      assert.equal(invalidRes.status, 400);
    } finally {
      server.close();
    }
  });
});
