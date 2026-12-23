import type { ResumeAnalysisResponse, ResumeQuotaStatus } from "@/types/resume";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://localhost:8000";

export class ResumeApiClientError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = "RESUME_API_ERROR", statusCode = 500) {
    super(message);
    this.name = "ResumeApiClientError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export async function fetchResumeQuota(): Promise<ResumeQuotaStatus> {
  const response = await fetch(`${API_BASE_URL}/api/resume/quota`, {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  const payload = (await response.json()) as {
    success: boolean;
    data?: ResumeQuotaStatus;
    error?: { code: string; message: string };
  };
  if (!response.ok || !payload.success || !payload.data) {
    throw new ResumeApiClientError(
      payload.error?.message ?? "Unable to check resume quota.",
      payload.error?.code ?? "RESUME_QUOTA_ERROR",
      response.status,
    );
  }
  return payload.data;
}

export async function analyzeResumeRequest(input: {
  file?: File | null;
  resumeText?: string;
  targetRole?: string;
  experienceLevel?: string;
  jobDescription?: string;
  consentConfirmed: boolean;
}): Promise<ResumeAnalysisResponse> {
  let response: Response;
  try {
    if (input.file) {
      const formData = new FormData();
      formData.append("file", input.file);
      if (input.targetRole) formData.append("targetRole", input.targetRole);
      if (input.experienceLevel) {
        formData.append("experienceLevel", input.experienceLevel);
      }
      if (input.jobDescription) {
        formData.append("jobDescription", input.jobDescription);
      }
      formData.append("consentConfirmed", String(input.consentConfirmed));

      response = await fetch(`${API_BASE_URL}/api/resume/analyze`, {
        method: "POST",
        credentials: "include",
        body: formData,
        signal: AbortSignal.timeout(35000),
      });
    } else {
      response = await fetch(`${API_BASE_URL}/api/resume/analyze`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          resumeText: input.resumeText || "",
          targetRole: input.targetRole || undefined,
          experienceLevel: input.experienceLevel || undefined,
          jobDescription: input.jobDescription || undefined,
          consentConfirmed: input.consentConfirmed,
        }),
        signal: AbortSignal.timeout(35000),
      });
    }
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      throw new ResumeApiClientError(
        "Resume analysis timed out. Please try again.",
        "REQUEST_TIMEOUT",
        504,
      );
    }
    throw new ResumeApiClientError(
      `Could not reach the ProfileScope API server (${API_BASE_URL}).`,
      "NETWORK_ERROR",
      503,
    );
  }

  const payload = (await response.json()) as {
    success: boolean;
    data?: ResumeAnalysisResponse;
    error?: { code: string; message: string };
  };

  if (!response.ok || !payload.success || !payload.data) {
    throw new ResumeApiClientError(
      payload.error?.message ?? "Resume analysis failed.",
      payload.error?.code ?? "RESUME_API_ERROR",
      response.status,
    );
  }

  return payload.data;
}
