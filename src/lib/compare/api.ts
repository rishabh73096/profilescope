import type { CompareProfilesResponse } from "@/types/compare";
import type { NormalizedGitHubAnalysis } from "@/types/github";
import type { NormalizedLinkedInProfile } from "@/types/linkedin";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://localhost:8000";

export class CompareApiClientError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = "COMPARE_ERROR", statusCode = 500) {
    super(message);
    this.name = "CompareApiClientError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export interface CompareSlotPayload {
  platform: "github" | "linkedin" | "combined";
  url?: string;
  username?: string;
  githubData?: NormalizedGitHubAnalysis | null;
  linkedinData?: NormalizedLinkedInProfile | null;
}

export async function compareProfilesRequest(payload: {
  profileA: CompareSlotPayload;
  profileB: CompareSlotPayload;
  includeAi?: boolean;
}): Promise<CompareProfilesResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/compare/profiles`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30000),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new CompareApiClientError(
        "Profile comparison timed out. Please try again.",
        "REQUEST_TIMEOUT",
        504,
      );
    }
    throw new CompareApiClientError(
      "Could not reach the ProfileScope API server.",
      "NETWORK_ERROR",
      503,
    );
  }

  let json:
    | { success: true; data: CompareProfilesResponse }
    | { success: false; error: { code: string; message: string } };
  try {
    json = (await response.json()) as
      | { success: true; data: CompareProfilesResponse }
      | { success: false; error: { code: string; message: string } };
  } catch {
    throw new CompareApiClientError(
      "Received an invalid response from the comparison API.",
      "INVALID_RESPONSE",
      502,
    );
  }

  if (!response.ok || !json.success) {
    const err = !json.success ? json.error : null;
    throw new CompareApiClientError(
      err?.message || "Profile comparison failed.",
      err?.code || "COMPARE_ERROR",
      response.status,
    );
  }

  return json.data;
}
