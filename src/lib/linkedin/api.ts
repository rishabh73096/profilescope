import type {
  LinkedInExperience,
  NormalizedLinkedInProfile,
} from "@/types/linkedin";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://localhost:8000";

export const MAX_LINKEDIN_PDF_BYTES = 5 * 1024 * 1024; // 5 MB

export class LinkedInApiClientError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = "LINKEDIN_API_ERROR", statusCode = 500) {
    super(message);
    this.name = "LinkedInApiClientError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export function validatePdfFile(file: File): string | null {
  const isPdfMime = file.type === "application/pdf";
  const isPdfExt = file.name.toLowerCase().endsWith(".pdf");

  if (!isPdfMime && !isPdfExt) {
    return "Only PDF files (.pdf) are supported for LinkedIn profile import.";
  }

  if (file.size === 0) {
    return "The selected PDF file is empty.";
  }

  if (file.size > MAX_LINKEDIN_PDF_BYTES) {
    return "The selected PDF exceeds the 5 MB size limit.";
  }

  return null;
}

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiFailure {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

async function parseApiResponse<T>(response: Response): Promise<T> {
  let payload: ApiSuccess<T> | ApiFailure;
  try {
    payload = (await response.json()) as ApiSuccess<T> | ApiFailure;
  } catch {
    throw new LinkedInApiClientError(
      "Received an invalid response from the ProfileScope API.",
      "INVALID_RESPONSE",
      502,
    );
  }

  if (!response.ok || !payload.success) {
    const err = !payload.success ? payload.error : null;
    throw new LinkedInApiClientError(
      err?.message || "LinkedIn import request failed.",
      err?.code || "LINKEDIN_API_ERROR",
      response.status,
    );
  }

  return payload.data;
}

export async function uploadLinkedInPdf(
  file: File,
  consent: boolean,
  profileUrl?: string | null,
): Promise<NormalizedLinkedInProfile> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("consent", consent ? "true" : "false");
  if (profileUrl) {
    formData.append("profileUrl", profileUrl);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/linkedin/import/pdf`, {
      method: "POST",
      body: formData,
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new LinkedInApiClientError(
      "Could not reach the ProfileScope API server. Ensure the backend is running.",
      "NETWORK_ERROR",
      503,
    );
  }

  return parseApiResponse<NormalizedLinkedInProfile>(response);
}

export async function submitManualLinkedInImport(payload: {
  consent: true;
  basic: NormalizedLinkedInProfile["basic"];
  experience: NormalizedLinkedInProfile["experience"];
  education: NormalizedLinkedInProfile["education"];
  skills: string[];
  certifications: NormalizedLinkedInProfile["certifications"];
  additional: NormalizedLinkedInProfile["additional"];
}): Promise<NormalizedLinkedInProfile> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/linkedin/import/manual`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new LinkedInApiClientError(
      "Could not reach the ProfileScope API server. Ensure the backend is running.",
      "NETWORK_ERROR",
      503,
    );
  }

  return parseApiResponse<NormalizedLinkedInProfile>(response);
}

export async function fetchLinkedInOAuthStatus(): Promise<{
  configured: boolean;
  message: string;
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/linkedin/oauth/status`, {
      method: "GET",
      signal: AbortSignal.timeout(6000),
    });
    return await parseApiResponse<{ configured: boolean; message: string }>(
      response,
    );
  } catch {
    return {
      configured: false,
      message:
        "LinkedIn OAuth is not available right now. Use Upload LinkedIn PDF or Manual Profile Import instead.",
    };
  }
}

function parseMonthYear(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Date.parse(trimmed);
  if (!Number.isNaN(parsed)) return parsed;
  const yearOnly = trimmed.match(/^(\d{4})$/);
  if (yearOnly) {
    return Date.UTC(Number.parseInt(yearOnly[1], 10), 0, 1);
  }
  return null;
}

export function calculateTotalExperienceLabel(
  experiences: LinkedInExperience[],
  nowMs = Date.now(),
): string | null {
  let totalMonths = 0;
  let validRanges = 0;

  for (const exp of experiences) {
    const startMs = parseMonthYear(exp.startDate);
    if (startMs === null) continue;

    const endMs = exp.isCurrent
      ? nowMs
      : parseMonthYear(exp.endDate);

    if (endMs === null || endMs < startMs) continue;

    const months = Math.max(
      1,
      Math.round((endMs - startMs) / (1000 * 60 * 60 * 24 * 30.4375)),
    );
    totalMonths += months;
    validRanges += 1;
  }

  if (validRanges === 0 || totalMonths === 0) return null;

  const years = Math.floor(totalMonths / 12);
  const remainingMonths = totalMonths % 12;

  if (years === 0) {
    return `${remainingMonths} mo${remainingMonths === 1 ? "" : "s"}`;
  }
  if (remainingMonths === 0) {
    return `${years} yr${years === 1 ? "" : "s"}`;
  }
  return `${years} yr${years === 1 ? "" : "s"} ${remainingMonths} mo${remainingMonths === 1 ? "" : "s"}`;
}
