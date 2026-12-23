import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { linkedinService } from "../services/linkedin.service.js";
import { AppError, sendSuccess } from "../utils/api-response.js";

export async function importLinkedInPdf(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.file) {
      throw new AppError(
        400,
        "LINKEDIN_PDF_MISSING",
        "Please upload a PDF file.",
      );
    }

    const consentRaw = req.body?.consent;
    const consentConfirmed = consentRaw === true || consentRaw === "true";
    const profileUrlHint =
      typeof req.body?.profileUrl === "string"
        ? req.body.profileUrl.trim() || null
        : null;

    const profile = await linkedinService.importFromPdf(
      req.file.buffer,
      consentConfirmed,
      profileUrlHint,
    );

    sendSuccess(res, profile);
  } catch (error) {
    next(error);
  }
}

export function importLinkedInManual(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const profile = linkedinService.importFromManual(req.body);
    sendSuccess(res, profile);
  } catch (error) {
    next(error);
  }
}

export function getLinkedInOAuthStatus(
  _req: Request,
  res: Response,
): void {
  sendSuccess(res, linkedinService.getOAuthStatus());
}

export function startLinkedInOAuth(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const state = crypto.randomBytes(16).toString("hex");
    const authorizeUrl = linkedinService.getOAuthAuthorizeUrl(state);
    res.redirect(authorizeUrl);
  } catch (error) {
    next(error);
  }
}

export async function handleLinkedInOAuthCallback(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const code = typeof req.query.code === "string" ? req.query.code : "";
    if (!code) {
      throw new AppError(
        400,
        "LINKEDIN_OAUTH_CODE_MISSING",
        "Authorization code is missing from LinkedIn callback.",
      );
    }

    const profile = await linkedinService.exchangeOAuthCodeForProfile(code);
    sendSuccess(res, profile);
  } catch (error) {
    next(error);
  }
}
