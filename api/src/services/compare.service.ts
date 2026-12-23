import crypto from "node:crypto";
import { env } from "../config/env.js";
import type {
  AiComparisonInsights,
  CompareProfileSummary,
  CompareProfilesResponse,
  CompareSkillRow,
} from "../types/compare.types.js";
import type { NormalizedGitHubAnalysis } from "../types/github.types.js";
import type { NormalizedLinkedInProfile } from "../types/linkedin.types.js";
import { AppError } from "../utils/api-response.js";
import {
  aiComparisonOutputSchema,
  compareProfilesRequestSchema,
  type CompareProfileInput,
} from "../validators/compare.validator.js";
import { usernameParamSchema } from "../validators/github.validator.js";
import type { AiProvider } from "./ai/ai-provider.interface.js";
import { GeminiProvider } from "./ai/gemini.provider.js";
import {
  GitHubService,
  githubService as defaultGitHubService,
} from "./github.service.js";
import { unifiedReportService } from "./unified-report.service.js";

const COMPARE_SYSTEM_PROMPT = `You are ProfileScope's evidence-based profile comparison analyst.
Compare Profile A and Profile B strictly from the supplied structured evidence.

RULES:
1. Never declare one person universally better, more employable, or an overall "winner".
2. Never invent credentials, projects, skills, or employment durations.
3. Highlight missing data and asymmetric source coverage explicitly.
4. Explain every comparison point using concrete evidence from Profile A and Profile B.
5. Never make salary predictions.

Return ONLY valid JSON matching:
{
  "keySimilarities": ["string"],
  "importantDifferences": ["string"],
  "complementaryStrengths": ["string"],
  "strongerEvidenceAreas": [
    {
      "area": "string",
      "profile": "Profile A | Profile B | Both",
      "reasoning": "string"
    }
  ],
  "dataLimitations": ["string"]
}`;

function extractGitHubUsername(input: CompareProfileInput): string {
  if (input.username?.trim()) {
    const parsed = usernameParamSchema.safeParse({ username: input.username });
    if (!parsed.success) {
      throw new AppError(
        400,
        "GITHUB_INVALID_USERNAME",
        parsed.error.issues[0]?.message ?? "Invalid GitHub username.",
      );
    }
    return parsed.data.username;
  }

  if (input.url?.trim()) {
    const raw = /^https?:\/\//i.test(input.url.trim())
      ? input.url.trim()
      : `https://${input.url.trim()}`;
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(raw);
    } catch {
      throw new AppError(
        400,
        "COMPARE_INVALID_URL",
        `Invalid URL provided: ${input.url}`,
      );
    }

    const host = parsedUrl.hostname.toLowerCase();
    if (host !== "github.com" && host !== "www.github.com") {
      throw new AppError(
        400,
        "COMPARE_INVALID_GITHUB_URL",
        `Expected a GitHub profile URL, received ${parsedUrl.hostname}.`,
      );
    }

    const segments = parsedUrl.pathname.split("/").filter(Boolean);
    if (segments.length !== 1) {
      throw new AppError(
        400,
        "COMPARE_INVALID_GITHUB_URL",
        "Enter a GitHub profile URL (github.com/username), not a repository or subpage.",
      );
    }

    const validated = usernameParamSchema.safeParse({ username: segments[0] });
    if (!validated.success) {
      throw new AppError(
        400,
        "GITHUB_INVALID_USERNAME",
        validated.error.issues[0]?.message ?? "Invalid GitHub username.",
      );
    }
    return validated.data.username;
  }

  throw new AppError(
    400,
    "COMPARE_MISSING_GITHUB_INPUT",
    "Provide a GitHub profile URL, username, or pre-loaded GitHub data.",
  );
}

interface ResolvedSide {
  summary: CompareProfileSummary;
  skillSources: Map<string, string>;
  sources: string[];
  missing: string[];
}

interface CacheEntry {
  value: CompareProfilesResponse;
  expiresAt: number;
}

export class CompareService {
  private readonly ghService: GitHubService;
  private readonly aiProvider: AiProvider;
  private readonly cacheTtlMs: number;
  private readonly cache = new Map<string, CacheEntry>();

  constructor(options?: {
    githubService?: GitHubService;
    aiProvider?: AiProvider;
    cacheTtlSeconds?: number;
  }) {
    this.ghService = options?.githubService ?? defaultGitHubService;
    this.aiProvider = options?.aiProvider ?? new GeminiProvider();
    const ttl = options?.cacheTtlSeconds ?? env.cacheTtlSeconds;
    this.cacheTtlMs = ttl * 1000;
  }

  public async compareProfiles(
    rawBody: unknown,
  ): Promise<CompareProfilesResponse> {
    const parsed = compareProfilesRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "COMPARE_VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid comparison request.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const { profileA: inputA, profileB: inputB, includeAi } = parsed.data;

    const [resolvedA, resolvedB] = await Promise.all([
      this.resolveSide("Profile A", inputA),
      this.resolveSide("Profile B", inputB),
    ]);

    const skillsComparison = this.compareSkills(
      resolvedA.skillSources,
      resolvedB.skillSources,
    );

    const bothHaveGitHub =
      resolvedA.summary.githubAvailable && resolvedB.summary.githubAvailable;
    const githubComparison = bothHaveGitHub
      ? { comparable: true }
      : {
          comparable: false,
          reason:
            "GitHub metrics are only directly comparable when both profiles include GitHub data.",
        };

    const cacheKey = crypto
      .createHash("sha256")
      .update(
        JSON.stringify({
          a: resolvedA.summary,
          b: resolvedB.summary,
          includeAi,
        }),
      )
      .digest("hex");

    if (this.cacheTtlMs > 0) {
      const cached = this.cache.get(cacheKey);
      if (cached && Date.now() <= cached.expiresAt) {
        return {
          ...cached.value,
          cached: true,
        };
      }
    }

    const aiComparison = includeAi
      ? await this.generateAiComparison(
          resolvedA.summary,
          resolvedB.summary,
          skillsComparison.commonSkills,
        )
      : {
          available: false,
          reason: "AI comparison was disabled for this request.",
          keySimilarities: [],
          importantDifferences: [],
          complementaryStrengths: [],
          strongerEvidenceAreas: [],
          dataLimitations: [],
        };

    const response: CompareProfilesResponse = {
      comparedAt: new Date().toISOString(),
      cached: false,
      profileA: resolvedA.summary,
      profileB: resolvedB.summary,
      skillsComparison,
      githubComparison,
      aiComparison,
      sourcesAndLimitations: {
        sourcesA: resolvedA.sources,
        sourcesB: resolvedB.sources,
        missingA: resolvedA.missing,
        missingB: resolvedB.missing,
      },
    };

    if (this.cacheTtlMs > 0) {
      this.cache.set(cacheKey, {
        value: response,
        expiresAt: Date.now() + this.cacheTtlMs,
      });
    }

    return response;
  }

  private async resolveSide(
    label: string,
    input: CompareProfileInput,
  ): Promise<ResolvedSide> {
    let github: NormalizedGitHubAnalysis | null =
      (input.githubData as NormalizedGitHubAnalysis | null) ?? null;
    const linkedin: NormalizedLinkedInProfile | null =
      (input.linkedinData as NormalizedLinkedInProfile | null) ?? null;

    if ((input.platform === "github" || input.platform === "combined") && !github) {
      const username = extractGitHubUsername(input);
      github = await this.ghService.getProfileAnalysis(username, {
        page: 1,
        perPage: 100,
        sort: "updated",
        direction: "desc",
        includeForks: true,
      });
    }

    if (input.platform === "linkedin" && !linkedin) {
      throw new AppError(
        400,
        "COMPARE_LINKEDIN_IMPORT_REQUIRED",
        `${label}: LinkedIn URLs cannot be scraped directly. Import the LinkedIn PDF or manual profile first, then select it for comparison.`,
      );
    }

    const report = unifiedReportService.buildReport({
      profileId: `cmp-${label.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
      github,
      linkedin,
    });

    const skillSources = new Map<string, string>();
    if (github) {
      for (const lang of Object.keys(github.languages.totalBytes)) {
        skillSources.set(lang, "GitHub Repositories");
      }
      for (const repo of github.repositories) {
        if (repo.language && !skillSources.has(repo.language)) {
          skillSources.set(repo.language, "GitHub Repository Metadata");
        }
      }
    }
    if (linkedin) {
      for (const skill of linkedin.skills) {
        const existing = skillSources.get(skill);
        skillSources.set(
          skill,
          existing ? `${existing} + LinkedIn` : "LinkedIn Profile",
        );
      }
    }

    const techSet = new Set<string>();
    for (const p of report.projects) {
      for (const t of p.technologies) techSet.add(t);
    }

    const employmentEntries = report.timeline.filter(
      (t) => t.kind === "employment",
    );

    const summary: CompareProfileSummary = {
      label,
      mode: report.mode,
      githubAvailable: report.dataCoverage.githubAvailable,
      linkedinAvailable: report.dataCoverage.linkedinAvailable,
      fullName: report.executiveSummary.fullName,
      avatarUrl: report.executiveSummary.avatarUrl,
      headline: report.executiveSummary.headline,
      currentRole: report.executiveSummary.currentRole,
      location: report.executiveSummary.location,
      githubUrl: report.executiveSummary.githubUrl,
      linkedinUrl: report.executiveSummary.linkedinUrl,
      githubMetrics: report.githubSummary
        ? {
            publicRepos: report.githubSummary.publicRepos,
            analyzedReposCount: report.githubSummary.analyzedReposCount,
            totalStars: report.githubSummary.totalStars,
            totalForks: report.githubSummary.totalForks,
            followers: report.githubSummary.followers,
            following: report.githubSummary.following,
            originalRepos: report.githubSummary.originalRepos,
            forkedRepos: report.githubSummary.forkedRepos,
            recentEventsCount: report.githubSummary.recentEventsCount,
            topLanguages: report.githubSummary.languageDistribution
              .slice(0, 5)
              .map((l) => ({ name: l.name, percentage: l.percentage })),
          }
        : null,
      experience: {
        rolesCount: employmentEntries.length,
        totalDurationLabel: report.background.totalExperienceLabel,
        roles: employmentEntries.slice(0, 5).map((r) => ({
          title: r.title,
          organization: r.organization,
          startDate: r.startDate,
          endDate: r.endDate,
        })),
      },
      education: (linkedin?.education ?? []).map((e) => ({
        institutionName: e.institutionName ?? null,
        degree: e.degree ?? null,
        fieldOfStudy: e.fieldOfStudy ?? null,
      })),
      certificationsCount: report.background.certifications.length,
      projects: {
        count: report.projects.length,
        technologies: Array.from(techSet).slice(0, 15),
      },
    };

    return {
      summary,
      skillSources,
      sources: report.executiveSummary.availableSources,
      missing: report.dataCoverage.missingNotes,
    };
  }

  private compareSkills(
    skillsA: Map<string, string>,
    skillsB: Map<string, string>,
  ): CompareProfilesResponse["skillsComparison"] {
    const normA = new Map<string, { display: string; source: string }>();
    for (const [name, source] of skillsA.entries()) {
      normA.set(name.toLowerCase(), { display: name, source });
    }

    const normB = new Map<string, { display: string; source: string }>();
    for (const [name, source] of skillsB.entries()) {
      normB.set(name.toLowerCase(), { display: name, source });
    }

    const allKeys = Array.from(new Set([...normA.keys(), ...normB.keys()])).sort();
    const commonSkills: string[] = [];
    const uniqueToA: string[] = [];
    const uniqueToB: string[] = [];
    const rows: CompareSkillRow[] = [];

    for (const key of allKeys) {
      const a = normA.get(key);
      const b = normB.get(key);
      const displayName = a?.display ?? b?.display ?? key;

      if (a && b) commonSkills.push(displayName);
      else if (a) uniqueToA.push(displayName);
      else if (b) uniqueToB.push(displayName);

      rows.push({
        skill: displayName,
        inA: Boolean(a),
        inB: Boolean(b),
        sourceA: a?.source ?? null,
        sourceB: b?.source ?? null,
      });
    }

    return { commonSkills, uniqueToA, uniqueToB, rows };
  }

  private async generateAiComparison(
    profileA: CompareProfileSummary,
    profileB: CompareProfileSummary,
    commonSkills: string[],
  ): Promise<AiComparisonInsights> {
    try {
      const prompt = `Compare Profile A and Profile B based strictly on this structured evidence:\n${JSON.stringify(
        { profileA, profileB, commonSkills },
        null,
        2,
      )}`;
      const raw = await this.aiProvider.generateStructuredJson(
        COMPARE_SYSTEM_PROMPT,
        prompt,
      );
      const cleaned = raw
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```$/i, "")
        .trim();
      const parsed = JSON.parse(cleaned);
      const validated = aiComparisonOutputSchema.safeParse(parsed);
      if (!validated.success) {
        return {
          available: false,
          reason: "AI comparison output did not match the expected schema.",
          keySimilarities: [],
          importantDifferences: [],
          complementaryStrengths: [],
          strongerEvidenceAreas: [],
          dataLimitations: [],
        };
      }

      return {
        available: true,
        ...validated.data,
      };
    } catch (error) {
      return {
        available: false,
        reason:
          error instanceof AppError
            ? error.message
            : "AI comparison is currently unavailable.",
        keySimilarities: [],
        importantDifferences: [],
        complementaryStrengths: [],
        strongerEvidenceAreas: [],
        dataLimitations: [],
      };
    }
  }
}

export const compareService = new CompareService();
