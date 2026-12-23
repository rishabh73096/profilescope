import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { resumeService } from "../services/resume.service.js";
import { AppError, sendSuccess } from "../utils/api-response.js";
import { resumeAnalyzeBodySchema } from "../validators/resume.validator.js";

const FREE_RESUME_COOKIE = "ps_resume_free_used";

function signFreeMarker(): string {
  const payload = "used:1";
  const sig = crypto
    .createHmac("sha256", env.jwtAccessSecret)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function hasValidFreeUsedCookie(req: Request): boolean {
  const raw = req.cookies?.[FREE_RESUME_COOKIE] as string | undefined;
  if (!raw) return false;
  return raw === signFreeMarker();
}

export function getResumeQuotaStatus(req: Request, res: Response): void {
  const authenticated = Boolean(req.user);
  const freeUsed = hasValidFreeUsedCookie(req);
  sendSuccess(res, {
    authenticated,
    freeLimit: 1,
    freeRemaining: authenticated ? null : freeUsed ? 0 : 1,
    requiresLogin: !authenticated && freeUsed,
  });
}

export async function analyzeResume(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authenticated = Boolean(req.user);
    if (!authenticated && hasValidFreeUsedCookie(req)) {
      throw new AppError(
        401,
        "RESUME_LOGIN_REQUIRED",
        "You have used your 1 free resume analysis. Please sign in or create a free account to analyze more resumes.",
      );
    }

    const parsedBody = resumeAnalyzeBodySchema.safeParse(req.body);
    if (!parsedBody.success) {
      throw new AppError(
        400,
        "RESUME_VALIDATION_ERROR",
        parsedBody.error.issues[0]?.message ?? "Invalid resume analysis input.",
      );
    }

    let resumeText = parsedBody.data.resumeText || "";
    let sourceType: "pdf" | "text" = "text";

    if (req.file) {
      resumeText = await resumeService.extractTextFromPdf(req.file.buffer);
      sourceType = "pdf";
    } else if (!resumeText) {
      throw new AppError(
        400,
        "RESUME_INPUT_REQUIRED",
        "Please upload a resume PDF or paste your resume text.",
      );
    }

    const result = await resumeService.analyzeResume({
      resumeText,
      sourceType,
      targetRole: parsedBody.data.targetRole,
      experienceLevel: parsedBody.data.experienceLevel,
      jobDescription: parsedBody.data.jobDescription,
      authenticated,
    });

    if (!authenticated) {
      const isProd = env.nodeEnv === "production";
      res.cookie(FREE_RESUME_COOKIE, signFreeMarker(), {
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
        maxAge: 365 * 24 * 60 * 60 * 1000,
        path: "/",
      });
    }

    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}
