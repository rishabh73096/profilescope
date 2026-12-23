import { createRequire } from "node:module";
import type { ResumeAnalysisResponse } from "../types/resume.types.js";
import { AppError } from "../utils/api-response.js";
import { resumeAiOutputSchema } from "../validators/resume.validator.js";
import type { AiProvider } from "./ai/ai-provider.interface.js";
import { GeminiProvider } from "./ai/gemini.provider.js";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse") as (
  buffer: Buffer,
) => Promise<{ text: string }>;

const RESUME_SYSTEM_PROMPT = `You are a Principal Software Engineer, Technical Recruiter, and ATS Resume Specialist with 20+ years of experience reviewing developer and tech resumes.
Analyze ONLY the resume text and optional target role provided by the user.

GOAL:
Give a brutally honest, high-value, actionable resume audit & fixer report:
1. Spelling, Grammar, Capitalization & Consistency Fixes: Find real typos, misspellings (e.g. "analiser", "recieved", "javscript"), tense mismatches (past vs present), and formatting inconsistencies in the text. If none exist, return an empty array.
2. Section-by-Section Audit: Evaluate Summary/Headline, Experience, Projects, Skills, Education, and Links/Certifications. Point out exact issues and exact fixes for each section (including missing sections).
3. Bullet Point Rewrites (Before -> After): Pick weak, vague, or responsibility-only bullets from the resume and rewrite them into strong, impact-driven technical bullets. NEVER invent fake metrics or numbers — if a metric is missing, use a placeholder like "[X%]" or "[N ms]" and note what to measure.
4. Skills & Target Role Optimization: Identify skills backed by experience/projects vs skills that are missing or unsupported for the target role, and provide a clean categorized "skillsSectionRewrite".
5. ATS & Readability Check + Action Checklist: Give concrete, prioritized steps the user can apply immediately.

STRICT RULES:
- Never fabricate companies, degrees, dates, metrics, or projects not present in the resume.
- Every spelling fix and bullet rewrite must quote actual text from the provided resume.
- Return ONLY valid JSON matching this exact structure:
{
  "overallVerdict": {
    "overallScore": 0-100 integer representing honest overall resume quality percentage,
    "summary": "string",
    "targetRoleAlignment": "string",
    "strengths": ["string"],
    "topThreeFixes": ["string"]
  },
  "atsCheck": {
    "atsScore": 0-100 integer representing ATS compatibility and keyword match percentage,
    "readabilitySummary": "string",
    "missingSections": ["string"],
    "keywordGaps": ["string"],
    "matchedKeywords": ["string"],
    "formattingIssues": ["string"]
  },
  "spellingAndGrammarFixes": [
    {
      "original": "string",
      "corrected": "string",
      "context": "string",
      "reason": "string"
    }
  ],
  "sectionBySectionAudit": [
    {
      "section": "string",
      "status": "Strong | Needs Improvement | Missing | Weak",
      "score": 0-100 integer rating percentage for this specific section (0 if Missing),
      "issues": ["string"],
      "fixes": ["string"]
    }
  ],
  "bulletRewrites": [
    {
      "section": "string",
      "originalBullet": "string",
      "issue": "string",
      "improvedBullet": "string"
    }
  ],
  "skillsAndRoleOptimization": {
    "wellSupportedSkills": ["string"],
    "missingOrWeakRoleSkills": ["string"],
    "skillsSectionRewrite": "string",
    "rolePositioningAdvice": "string"
  },
  "actionChecklist": [
    {
      "priority": "High | Medium",
      "task": "string",
      "expectedImpact": "string"
    }
  ],
  "limitations": ["string"]
}`;

export class ResumeService {
  private readonly provider: AiProvider;

  constructor(provider?: AiProvider) {
    this.provider = provider ?? new GeminiProvider();
  }

  public async extractTextFromPdf(buffer: Buffer): Promise<string> {
    if (!buffer || buffer.length === 0) {
      throw new AppError(
        400,
        "RESUME_EMPTY_FILE",
        "The uploaded PDF file is empty.",
      );
    }

    let text = "";
    try {
      const parsed = await pdfParse(buffer);
      text = parsed.text || "";
    } catch {
      throw new AppError(
        422,
        "RESUME_PDF_PARSE_FAILED",
        "Could not extract text from this PDF. Ensure it is a valid text-based PDF or paste your resume text directly.",
      );
    }

    const cleaned = text.replace(/\r/g, "").trim();
    if (cleaned.length < 80) {
      throw new AppError(
        422,
        "RESUME_PDF_UNREADABLE",
        "Very little readable text was found in this PDF (it may be a scanned image). Please upload a text-based PDF or paste your resume text.",
      );
    }
    return cleaned;
  }

  public async analyzeResume(input: {
    resumeText: string;
    sourceType: "pdf" | "text";
    targetRole?: string;
    experienceLevel?: string;
    jobDescription?: string;
    authenticated: boolean;
  }): Promise<ResumeAnalysisResponse> {
    const trimmed = input.resumeText.trim();
    if (trimmed.length < 80) {
      throw new AppError(
        400,
        "RESUME_TEXT_TOO_SHORT",
        "Please provide at least 80 characters of resume text so the AI can perform a meaningful audit.",
      );
    }

    const compactText = trimmed.slice(0, 24000);
    const userPrompt = JSON.stringify(
      {
        targetRole: input.targetRole || "Software / Full-Stack Engineer",
        experienceLevel: input.experienceLevel || "Not specified",
        jobDescription: input.jobDescription?.slice(0, 6000) || null,
        resumeText: compactText,
        truncated: trimmed.length > 24000,
      },
      null,
      2,
    );

    const rawText = await this.provider.generateStructuredJson(
      RESUME_SYSTEM_PROMPT,
      userPrompt,
    );

    let rawOutput: unknown;
    try {
      rawOutput = JSON.parse(rawText);
    } catch {
      throw new AppError(
        502,
        "RESUME_AI_INVALID_OUTPUT",
        "AI provider returned malformed JSON for the resume analysis.",
      );
    }

    const parsedAi = resumeAiOutputSchema.safeParse(rawOutput);
    if (!parsedAi.success) {
      throw new AppError(
        502,
        "RESUME_AI_INVALID_OUTPUT",
        "AI provider returned an unexpected resume analysis format. Please try again.",
      );
    }

    return {
      ...parsedAi.data,
      meta: {
        provider: this.provider.name,
        model: this.provider.model,
        analyzedAt: new Date().toISOString(),
        sourceType: input.sourceType,
        targetRole: input.targetRole || null,
        extractedCharacterCount: trimmed.length,
        authenticated: input.authenticated,
        freeTrialRemaining: input.authenticated ? -1 : 0,
      },
    };
  }
}

export const resumeService = new ResumeService();
