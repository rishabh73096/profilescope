import type { AiProfileAnalysisResponse } from "@/types/analysis";
import type { NormalizedGitHubAnalysis } from "@/types/github";
import type { NormalizedLinkedInProfile } from "@/types/linkedin";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://localhost:8000";

const INPUT_PREFIX = "profilescope:analysis-input:";
const RESULT_PREFIX = "profilescope:analysis-result:";
const LATEST_GITHUB_KEY = "profilescope:latest-github";
const LATEST_LINKEDIN_KEY = "profilescope:latest-linkedin";

export interface StoredAnalysisInput {
  github?: NormalizedGitHubAnalysis | null;
  linkedin?: NormalizedLinkedInProfile | null;
}

export class AnalysisApiClientError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = "AI_ANALYSIS_ERROR", statusCode = 500) {
    super(message);
    this.name = "AnalysisApiClientError";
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

export async function runAiProfileAnalysis(
  input: StoredAnalysisInput,
  refresh = false,
): Promise<AiProfileAnalysisResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/analysis/profile`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        github: input.github ?? null,
        linkedin: input.linkedin ?? null,
        options: { refresh },
      }),
      signal: AbortSignal.timeout(30000),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new AnalysisApiClientError(
        "AI profile analysis timed out. Please try again.",
        "AI_REQUEST_TIMEOUT",
        504,
      );
    }
    throw new AnalysisApiClientError(
      "Could not reach the ProfileScope API server. Ensure the backend is running.",
      "NETWORK_ERROR",
      503,
    );
  }

  let payload: ApiSuccess<AiProfileAnalysisResponse> | ApiFailure;
  try {
    payload = (await response.json()) as
      | ApiSuccess<AiProfileAnalysisResponse>
      | ApiFailure;
  } catch {
    throw new AnalysisApiClientError(
      "Received an invalid response from the AI analysis endpoint.",
      "INVALID_RESPONSE",
      502,
    );
  }

  if (!response.ok || !payload.success) {
    const err = !payload.success ? payload.error : null;
    throw new AnalysisApiClientError(
      err?.message || "AI profile analysis failed.",
      err?.code || "AI_ANALYSIS_ERROR",
      response.status,
    );
  }

  return payload.data;
}

export function saveAnalysisInputToSession(
  profileId: string,
  input: StoredAnalysisInput,
): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      `${INPUT_PREFIX}${profileId}`,
      JSON.stringify(input),
    );
    if (input.github) {
      window.sessionStorage.setItem(
        LATEST_GITHUB_KEY,
        JSON.stringify(input.github),
      );
    }
    if (input.linkedin) {
      window.sessionStorage.setItem(
        LATEST_LINKEDIN_KEY,
        JSON.stringify(input.linkedin),
      );
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadAnalysisInputFromSession(
  profileId: string,
): StoredAnalysisInput | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(`${INPUT_PREFIX}${profileId}`);
    return raw ? (JSON.parse(raw) as StoredAnalysisInput) : null;
  } catch {
    return null;
  }
}

export function loadLatestSourcesFromSession(): StoredAnalysisInput {
  if (typeof window === "undefined") return {};
  try {
    const ghRaw = window.sessionStorage.getItem(LATEST_GITHUB_KEY);
    const liRaw = window.sessionStorage.getItem(LATEST_LINKEDIN_KEY);
    return {
      github: ghRaw ? (JSON.parse(ghRaw) as NormalizedGitHubAnalysis) : null,
      linkedin: liRaw ? (JSON.parse(liRaw) as NormalizedLinkedInProfile) : null,
    };
  } catch {
    return {};
  }
}

export function saveAiAnalysisToSession(
  profileId: string,
  result: AiProfileAnalysisResponse,
): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      `${RESULT_PREFIX}${profileId}`,
      JSON.stringify(result),
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadAiAnalysisFromSession(
  profileId: string,
): AiProfileAnalysisResponse | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(`${RESULT_PREFIX}${profileId}`);
    return raw ? (JSON.parse(raw) as AiProfileAnalysisResponse) : null;
  } catch {
    return null;
  }
}
