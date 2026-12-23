import { createRequire } from "node:module";
import { env } from "../config/env.js";
import type { NormalizedLinkedInProfile } from "../types/linkedin.types.js";
import { AppError } from "../utils/api-response.js";
import {
  manualLinkedInImportSchema,
  normalizedLinkedInProfileSchema,
} from "../validators/linkedin.validator.js";
import { parseLinkedInPdfText } from "./linkedin-pdf.parser.js";

const require = createRequire(import.meta.url);

type PdfParseFn = (dataBuffer: Buffer) => Promise<{ text: string; numpages: number }>;

export interface LinkedInServiceOptions {
  pdfParseFn?: PdfParseFn;
  fetchFn?: typeof fetch;
}

export class LinkedInService {
  private readonly pdfParseFn: PdfParseFn;
  private readonly fetchFn: typeof fetch;

  constructor(options: LinkedInServiceOptions = {}) {
    this.pdfParseFn =
      options.pdfParseFn ??
      (require("pdf-parse/lib/pdf-parse.js") as PdfParseFn);
    this.fetchFn = options.fetchFn ?? fetch;
  }

  public async importFromPdf(
    buffer: Buffer,
    consentConfirmed: boolean,
    profileUrlHint?: string | null,
  ): Promise<NormalizedLinkedInProfile> {
    if (!consentConfirmed) {
      throw new AppError(
        400,
        "LINKEDIN_CONSENT_REQUIRED",
        "Explicit user consent is required before processing an uploaded LinkedIn PDF.",
      );
    }

    if (!buffer || buffer.length === 0) {
      throw new AppError(
        400,
        "LINKEDIN_PDF_EMPTY",
        "The uploaded PDF file is empty.",
      );
    }

    let extractedText = "";
    try {
      const parsedPdf = await this.pdfParseFn(buffer);
      extractedText = (parsedPdf?.text ?? "").trim();
    } catch {
      throw new AppError(
        422,
        "LINKEDIN_PDF_PARSE_ERROR",
        "Unable to read the uploaded PDF file. Ensure it is a valid, unencrypted PDF document.",
      );
    }

    if (extractedText.replace(/\s+/g, "").length < 20) {
      throw new AppError(
        422,
        "LINKEDIN_PDF_UNREADABLE",
        "No readable text was found in this PDF. Scanned or image-only PDFs are not supported—please use LinkedIn's 'Save to PDF' export or manual import.",
      );
    }

    const parsedProfile = parseLinkedInPdfText(extractedText, profileUrlHint);
    const validated = normalizedLinkedInProfileSchema.safeParse(parsedProfile);

    if (!validated.success) {
      throw new AppError(
        422,
        "LINKEDIN_PROFILE_VALIDATION_FAILED",
        "Extracted PDF data could not be normalized cleanly.",
        validated.error.flatten().fieldErrors,
      );
    }

    return validated.data;
  }

  public importFromManual(rawBody: unknown): NormalizedLinkedInProfile {
    const parsed = manualLinkedInImportSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "LINKEDIN_MANUAL_VALIDATION_ERROR",
        parsed.error.issues[0]?.message ??
          "Invalid LinkedIn manual import payload.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const data = parsed.data;
    const normalized: NormalizedLinkedInProfile = {
      basic: {
        fullName: data.basic.fullName ?? null,
        headline: data.basic.headline ?? null,
        profileUrl: data.basic.profileUrl ?? null,
        profileImage: data.basic.profileImage ?? null,
        location: data.basic.location ?? null,
        about: data.basic.about ?? null,
        currentCompany: data.basic.currentCompany ?? null,
        currentPosition: data.basic.currentPosition ?? null,
      },
      experience: data.experience,
      education: data.education,
      skills: data.skills,
      certifications: data.certifications,
      additional: data.additional ?? {
        languages: [],
        volunteerExperience: [],
        projects: [],
        publications: [],
        courses: [],
        awards: [],
        recommendations: [],
      },
      meta: {
        source: "manual_input",
        importedAt: new Date().toISOString(),
        consentConfirmed: true,
        warnings: [],
      },
    };

    return normalized;
  }

  public getOAuthStatus(): {
    configured: boolean;
    message: string;
  } {
    const configured = Boolean(
      env.linkedinClientId && env.linkedinClientSecret && env.linkedinRedirectUri,
    );

    return {
      configured,
      message: configured
        ? "Official LinkedIn OAuth is configured for Sign In with LinkedIn (OpenID Connect)."
        : "LinkedIn OAuth is not configured on this server. Configure LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET, and LINKEDIN_REDIRECT_URI from an approved LinkedIn Developer App, or use PDF / Manual import.",
    };
  }

  public getOAuthAuthorizeUrl(state: string): string {
    const status = this.getOAuthStatus();
    if (!status.configured) {
      throw new AppError(
        503,
        "LINKEDIN_OAUTH_NOT_CONFIGURED",
        status.message,
      );
    }

    const params = new URLSearchParams({
      response_type: "code",
      client_id: env.linkedinClientId,
      redirect_uri: env.linkedinRedirectUri,
      state,
      scope: "openid profile email",
    });

    return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
  }

  public async exchangeOAuthCodeForProfile(
    code: string,
  ): Promise<NormalizedLinkedInProfile> {
    const status = this.getOAuthStatus();
    if (!status.configured) {
      throw new AppError(
        503,
        "LINKEDIN_OAUTH_NOT_CONFIGURED",
        status.message,
      );
    }

    const tokenRes = await this.fetchFn(
      "https://www.linkedin.com/oauth/v2/accessToken",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: env.linkedinRedirectUri,
          client_id: env.linkedinClientId,
          client_secret: env.linkedinClientSecret,
        }),
      },
    );

    if (!tokenRes.ok) {
      throw new AppError(
        502,
        "LINKEDIN_OAUTH_TOKEN_ERROR",
        "Failed to exchange LinkedIn authorization code.",
      );
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      throw new AppError(
        502,
        "LINKEDIN_OAUTH_TOKEN_ERROR",
        "LinkedIn OAuth response did not include an access token.",
      );
    }

    const userInfoRes = await this.fetchFn(
      "https://api.linkedin.com/v2/userinfo",
      {
        headers: {
          Authorization: `Bearer ${tokenJson.access_token}`,
        },
      },
    );

    if (!userInfoRes.ok) {
      throw new AppError(
        502,
        "LINKEDIN_API_ERROR",
        "Failed to retrieve authorized LinkedIn profile info.",
      );
    }

    const userInfo = (await userInfoRes.json()) as {
      name?: string;
      picture?: string;
      locale?: { country?: string };
    };

    return {
      basic: {
        fullName: userInfo.name ?? null,
        headline: null,
        profileUrl: null,
        profileImage: userInfo.picture ?? null,
        location: userInfo.locale?.country ?? null,
        about: null,
        currentCompany: null,
        currentPosition: null,
      },
      experience: [],
      education: [],
      skills: [],
      certifications: [],
      additional: {
        languages: [],
        volunteerExperience: [],
        projects: [],
        publications: [],
        courses: [],
        awards: [],
        recommendations: [],
      },
      meta: {
        source: "linkedin_oauth",
        importedAt: new Date().toISOString(),
        consentConfirmed: true,
        warnings: [
          "Standard LinkedIn OpenID Connect provides basic identity fields only. Use LinkedIn PDF import to add full work history, education, and skills.",
        ],
      },
    };
  }
}

export const linkedinService = new LinkedInService();
