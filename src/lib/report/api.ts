import type { AiProfileAnalysisResponse } from "@/types/analysis";
import type { NormalizedGitHubAnalysis } from "@/types/github";
import type { NormalizedLinkedInProfile } from "@/types/linkedin";
import type { UnifiedReportResponse } from "@/types/report";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://localhost:8000";

const REPORT_PREFIX = "profilescope:report:";

export class ReportApiClientError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = "REPORT_ERROR", statusCode = 500) {
    super(message);
    this.name = "ReportApiClientError";
    this.code = code;
    this.statusCode = statusCode;
  }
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

async function parseJson<T>(response: Response): Promise<T> {
  let payload: ApiSuccess<T> | ApiFailure;
  try {
    payload = (await response.json()) as ApiSuccess<T> | ApiFailure;
  } catch {
    throw new ReportApiClientError(
      "Received an invalid response from the report API.",
      "INVALID_RESPONSE",
      502,
    );
  }

  if (!response.ok || !payload.success) {
    const err = !payload.success ? payload.error : null;
    throw new ReportApiClientError(
      err?.message || "Failed to process unified report.",
      err?.code || "REPORT_ERROR",
      response.status,
    );
  }

  return payload.data;
}

export async function buildUnifiedReport(payload: {
  profileId: string;
  github?: NormalizedGitHubAnalysis | null;
  linkedin?: NormalizedLinkedInProfile | null;
  aiAnalysis?: AiProfileAnalysisResponse | null;
}): Promise<UnifiedReportResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/report/build`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new ReportApiClientError(
      "Could not reach the ProfileScope API server.",
      "NETWORK_ERROR",
      503,
    );
  }

  const report = await parseJson<UnifiedReportResponse>(response);
  saveUnifiedReportToSession(payload.profileId, report);
  return report;
}

export async function fetchUnifiedReport(
  profileId: string,
): Promise<UnifiedReportResponse> {
  let response: Response;
  try {
    response = await fetch(
      `${API_BASE_URL}/api/report/${encodeURIComponent(profileId)}`,
      {
        method: "GET",
        signal: AbortSignal.timeout(8000),
      },
    );
  } catch {
    throw new ReportApiClientError(
      "Could not reach the ProfileScope API server.",
      "NETWORK_ERROR",
      503,
    );
  }

  const report = await parseJson<UnifiedReportResponse>(response);
  saveUnifiedReportToSession(profileId, report);
  return report;
}

export function saveUnifiedReportToSession(
  profileId: string,
  report: UnifiedReportResponse,
): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      `${REPORT_PREFIX}${profileId}`,
      JSON.stringify(report),
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadUnifiedReportFromSession(
  profileId: string,
): UnifiedReportResponse | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(`${REPORT_PREFIX}${profileId}`);
    return raw ? (JSON.parse(raw) as UnifiedReportResponse) : null;
  } catch {
    return null;
  }
}

export async function downloadUnifiedReportPdf(
  profileId: string,
  ensureBuiltPayload?: {
    github?: NormalizedGitHubAnalysis | null;
    linkedin?: NormalizedLinkedInProfile | null;
    aiAnalysis?: AiProfileAnalysisResponse | null;
  },
): Promise<string> {
  const url = `${API_BASE_URL}/api/report/${encodeURIComponent(profileId)}/pdf`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      signal: AbortSignal.timeout(20000),
    });

    // If backend restarted and lost in-memory report, rebuild from session data and retry once
    if (
      response.status === 404 &&
      ensureBuiltPayload &&
      (ensureBuiltPayload.github || ensureBuiltPayload.linkedin)
    ) {
      await buildUnifiedReport({
        profileId,
        ...ensureBuiltPayload,
      });
      response = await fetch(url, {
        method: "GET",
        signal: AbortSignal.timeout(20000),
      });
    }
  } catch {
    throw new ReportApiClientError(
      "Could not reach the ProfileScope API server for PDF export.",
      "NETWORK_ERROR",
      503,
    );
  }

  if (!response.ok) {
    let message = "Failed to export PDF report.";
    try {
      const errJson = (await response.json()) as {
        error?: { message?: string };
      };
      if (errJson.error?.message) message = errJson.error.message;
    } catch {
      // Ignore JSON parse error on non-JSON failure
    }
    throw new ReportApiClientError(message, "PDF_EXPORT_ERROR", response.status);
  }

  const disposition = response.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename="([^"]+)"/i);
  const filename = match?.[1] || `profilescope-report-${profileId}.pdf`;

  const blob = await response.blob();
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(objectUrl);

  return filename;
}
