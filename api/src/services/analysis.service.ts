import crypto from "node:crypto";
import { env } from "../config/env.js";
import type { AiProfileAnalysisResponse } from "../types/analysis.types.js";
import { AppError } from "../utils/api-response.js";
import {
  aiAnalysisOutputSchema,
  analysisRequestSchema,
} from "../validators/analysis.validator.js";
import type { AiProvider } from "./ai/ai-provider.interface.js";
import { GeminiProvider } from "./ai/gemini.provider.js";
import { buildAnalysisEvidence } from "./analysis-evidence.builder.js";

const SYSTEM_PROMPT = `You are a Principal Software Engineer and Technical Hiring Director with 20+ years of experience evaluating developers, tech leads, and SaaS builders.
Analyze ONLY the structured GitHub and/or LinkedIn evidence provided by the user.

GOAL:
Do NOT merely repeat raw stats the user can already read on GitHub (like repo count or follower count).
Provide high-signal, actionable SaaS-grade engineering intelligence:
- Diagnose real portfolio, architecture, and career positioning gaps point-by-point.
- For every gap in "improvementAreas", explain WHY it weakens their profile (citing specific repos/fields) and give an exact, practical step-by-step fix they can execute immediately.
- Highlight concrete engineering strengths and realistic next-level product/career moves.

STRICT RULES:
1. Never invent, extrapolate, or fabricate experience, projects, certifications, skills, dates, or achievements.
2. Every skill assessment MUST cite concrete evidence from the input and use one of these exact categories:
   "Programming Languages", "Frontend Development", "Backend Development", "Databases", "Frameworks and Libraries", "Cloud and DevOps", "AI and Machine Learning", "Tools and Technologies".
3. Every skill assessment MUST use one of these exact assessment labels:
   "Strong Evidence", "Moderate Evidence", "Limited Evidence", "Not Enough Evidence"
   and confidence: "High", "Medium", "Low".
4. Never treat GitHub stars, follower counts, or language byte percentages as proof of expertise.
5. Never treat LinkedIn self-listed skills or certifications as independently verified unless explicitly verified.
6. For GitHub projects, clearly state in "metadataOnlyNote" that analysis is based on repository metadata/descriptions rather than full source code inspection.
7. Do not calculate or invent exact employment durations when LinkedIn dates are incomplete.
8. Do not guarantee job suitability, salary, or employment outcomes.
9. In "improvementAreas", provide 5 to 7 specific, numbered-ready gaps ordered by impact. Each item's "reasoning" must state the concrete gap/weakness, and "suggestedAction" must give a clear, actionable fix (exact repo improvements, README/demo/license/testing/positioning steps).

Return ONLY valid JSON matching this exact structure:
{
  "overview": {
    "summary": "string",
    "professionalPositioning": "string",
    "mainTechnicalFocus": "string",
    "experienceOverview": "string",
    "developerProfileOverview": "string",
    "primaryFocus": ["string"]
  },
  "skillsAssessment": [
    {
      "name": "string",
      "category": "Programming Languages | Frontend Development | Backend Development | Databases | Frameworks and Libraries | Cloud and DevOps | AI and Machine Learning | Tools and Technologies",
      "assessment": "Strong Evidence | Moderate Evidence | Limited Evidence | Not Enough Evidence",
      "confidence": "High | Medium | Low",
      "evidenceSources": ["string"],
      "evidence": ["string"],
      "reasoning": "string"
    }
  ],
  "projectAnalysis": [
    {
      "name": "string",
      "source": "github | linkedin",
      "overview": "string",
      "technologiesUsed": ["string"],
      "mainFunctionality": "string",
      "technicalComplexity": "string",
      "developmentPatterns": ["string"],
      "potentialChallenges": ["string"],
      "evidence": ["string"],
      "metadataOnlyNote": "string"
    }
  ],
  "experienceAnalysis": {
    "summary": "string",
    "careerProgression": ["string"],
    "roleTransitions": ["string"],
    "technologiesByRole": [
      {
        "role": "string",
        "company": "string | null",
        "technologies": ["string"]
      }
    ],
    "demonstratedResponsibilities": ["string"],
    "evidenceBackedAchievements": ["string"]
  },
  "strengths": [
    {
      "title": "string",
      "description": "string",
      "evidence": ["string"]
    }
  ],
  "improvementAreas": [
    {
      "area": "string",
      "reasoning": "string",
      "suggestedAction": "string"
    }
  ],
  "careerInsights": {
    "suggestedRoles": ["string"],
    "technicalDirections": ["string"],
    "recommendedSkills": ["string"],
    "projectIdeas": ["string"],
    "nextLearningSteps": ["string"]
  },
  "limitations": ["string"]
}`;

interface CacheEntry {
  value: AiProfileAnalysisResponse;
  expiresAt: number;
}

export class AnalysisService {
  private readonly provider: AiProvider;
  private readonly cacheTtlMs: number;
  private readonly cache = new Map<string, CacheEntry>();
  private readonly inFlight = new Map<string, Promise<AiProfileAnalysisResponse>>();

  constructor(options?: { provider?: AiProvider; cacheTtlSeconds?: number }) {
    this.provider = options?.provider ?? new GeminiProvider();
    const ttlSeconds = options?.cacheTtlSeconds ?? env.cacheTtlSeconds;
    this.cacheTtlMs = ttlSeconds * 1000;
  }

  public async analyzeProfile(
    rawBody: unknown,
  ): Promise<AiProfileAnalysisResponse> {
    const parsedRequest = analysisRequestSchema.safeParse(rawBody);
    if (!parsedRequest.success) {
      throw new AppError(
        400,
        "ANALYSIS_VALIDATION_ERROR",
        parsedRequest.error.issues[0]?.message ??
          "Invalid profile analysis request payload.",
        parsedRequest.error.flatten().fieldErrors,
      );
    }

    const request = parsedRequest.data;
    const prepared = buildAnalysisEvidence(request);
    const cacheKey = crypto
      .createHash("sha256")
      .update(
        `${this.provider.name}:${this.provider.model}:${JSON.stringify(prepared.compactPayload)}`,
      )
      .digest("hex");

    if (!request.options.refresh && this.cacheTtlMs > 0) {
      const cached = this.cache.get(cacheKey);
      if (cached && Date.now() <= cached.expiresAt) {
        return {
          ...cached.value,
          meta: {
            ...cached.value.meta,
            cached: true,
          },
        };
      }
    }

    const existing = this.inFlight.get(cacheKey);
    if (existing) {
      return existing;
    }

    const runPromise = this.executeAnalysis(prepared)
      .then((result) => {
        if (this.cacheTtlMs > 0) {
          this.cache.set(cacheKey, {
            value: result,
            expiresAt: Date.now() + this.cacheTtlMs,
          });
        }
        return result;
      })
      .finally(() => {
        this.inFlight.delete(cacheKey);
      });

    this.inFlight.set(cacheKey, runPromise);
    return runPromise;
  }

  private async executeAnalysis(
    prepared: ReturnType<typeof buildAnalysisEvidence>,
  ): Promise<AiProfileAnalysisResponse> {
    const userPrompt = `Analyze the following normalized profile evidence and return structured JSON:\n\n${JSON.stringify(prepared.compactPayload, null, 2)}`;

    const rawText = await this.provider.generateStructuredJson(
      SYSTEM_PROMPT,
      userPrompt,
    );

    let parsedJson: unknown;
    try {
      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```$/i, "")
        .trim();
      parsedJson = JSON.parse(cleaned);
    } catch {
      throw new AppError(
        502,
        "AI_INVALID_RESPONSE",
        "The AI provider returned malformed JSON that could not be parsed.",
      );
    }

    const validatedOutput = aiAnalysisOutputSchema.safeParse(parsedJson);
    if (!validatedOutput.success) {
      throw new AppError(
        502,
        "AI_RESPONSE_VALIDATION_FAILED",
        "The AI provider response did not match the required structured schema.",
        validatedOutput.error.flatten().fieldErrors,
      );
    }

    return {
      ...validatedOutput.data,
      evidenceAndSources: {
        githubAvailable: prepared.githubAvailable,
        linkedinAvailable: prepared.linkedinAvailable,
        verifiedSources: prepared.verifiedSources,
        userProvidedSources: prepared.userProvidedSources,
        missingInformation: prepared.missingInformation,
      },
      meta: {
        provider: this.provider.name,
        model: this.provider.model,
        analyzedAt: new Date().toISOString(),
        cached: false,
        mode: prepared.mode,
      },
    };
  }
}

export const analysisService = new AnalysisService();
