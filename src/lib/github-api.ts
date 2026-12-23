import type { NormalizedGitHubAnalysis } from "@/types/github";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://localhost:8000";

const SESSION_STORAGE_PREFIX = "profilescope:github:";

export class GitHubApiClientError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = "API_ERROR", statusCode = 500) {
    super(message);
    this.name = "GitHubApiClientError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

interface BackendSuccessResponse<T> {
  success: true;
  data: T;
}

interface BackendErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export interface FetchGitHubAnalysisOptions {
  perPage?: number;
  includeForks?: boolean;
  refresh?: boolean;
}

export async function fetchGitHubProfileAnalysis(
  username: string,
  options: FetchGitHubAnalysisOptions = {},
): Promise<NormalizedGitHubAnalysis> {
  const params = new URLSearchParams();
  if (options.perPage) params.set("per_page", String(options.perPage));
  if (options.includeForks) params.set("include_forks", "true");
  if (options.refresh) params.set("refresh", "true");

  const queryString = params.toString();
  const url = `${API_BASE_URL}/api/github/${encodeURIComponent(username)}${queryString ? `?${queryString}` : ""}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new GitHubApiClientError(
        "The request timed out while fetching the GitHub profile.",
        "REQUEST_TIMEOUT",
        504,
      );
    }
    throw new GitHubApiClientError(
      `Could not connect to the ProfileScope API server (${API_BASE_URL}). Ensure the backend is running.`,
      "NETWORK_ERROR",
      503,
    );
  }

  let payload: BackendSuccessResponse<NormalizedGitHubAnalysis> | BackendErrorResponse;
  try {
    payload = (await response.json()) as
      | BackendSuccessResponse<NormalizedGitHubAnalysis>
      | BackendErrorResponse;
  } catch {
    throw new GitHubApiClientError(
      "Received an invalid response from the ProfileScope API.",
      "INVALID_RESPONSE",
      502,
    );
  }

  if (!response.ok || !payload.success) {
    const errPayload = !payload.success ? payload.error : null;
    throw new GitHubApiClientError(
      errPayload?.message || "Failed to fetch GitHub profile.",
      errPayload?.code || "API_ERROR",
      response.status,
    );
  }

  return payload.data;
}

export function saveGitHubPreviewToSession(
  analysis: NormalizedGitHubAnalysis,
): void {
  if (typeof window === "undefined") return;
  try {
    const key = `${SESSION_STORAGE_PREFIX}${analysis.profile.username.toLowerCase()}`;
    window.sessionStorage.setItem(key, JSON.stringify(analysis));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadGitHubPreviewFromSession(
  username: string,
): NormalizedGitHubAnalysis | null {
  if (typeof window === "undefined") return null;
  try {
    const key = `${SESSION_STORAGE_PREFIX}${username.toLowerCase()}`;
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as NormalizedGitHubAnalysis;
  } catch {
    return null;
  }
}
