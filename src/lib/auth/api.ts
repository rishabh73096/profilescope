import type { AiProfileAnalysisResponse } from "@/types/analysis";
import type { CompareProfilesResponse } from "@/types/compare";
import type { UnifiedReportResponse } from "@/types/report";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://localhost:8000";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  emailVerifiedAt: string | null;
  accountStatus: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export interface SavedProfileItem {
  id: string;
  displayName: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
  availablePlatforms: string[];
  avatarUrl: string | null;
  summary: string | null;
  createdAt: string;
  lastAnalyzedAt: string;
  latestReportId: string | null;
}

export interface SavedReportSummary {
  id: string;
  savedProfileId: string | null;
  title: string;
  profileName: string;
  reportType: string;
  sourceRefs: string[];
  analysisVersion: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedReportDetail extends SavedReportSummary {
  reportPayload: UnifiedReportResponse;
  aiAnalysis: AiProfileAnalysisResponse | null;
}

export interface SavedComparisonSummary {
  id: string;
  profileALabel: string;
  profileBLabel: string;
  status: string;
  createdAt: string;
}

export interface PdfExportItem {
  id: string;
  savedReportId: string;
  filename: string;
  profileName: string;
  createdAt: string;
}

export interface UserActivityItem {
  id: string;
  actionType: string;
  entityId: string | null;
  description: string;
  createdAt: string;
}

export class AuthApiError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = "API_ERROR", statusCode = 500) {
    super(message);
    this.name = "AuthApiError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  retryOnExpired = true,
): Promise<T> {
  const headers: Record<string, string> = {
    ...(init.body ? { "Content-Type": "application/json" } : {}),
    ...(init.headers as Record<string, string> | undefined),
  };

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
      credentials: "include",
    });
  } catch {
    throw new AuthApiError(
      "Unable to connect to the ProfileScope API server.",
      "NETWORK_ERROR",
      503,
    );
  }

  let json:
    | { success: true; data: T }
    | { success: false; error: { code: string; message: string } };
  try {
    json = (await response.json()) as
      | { success: true; data: T }
      | { success: false; error: { code: string; message: string } };
  } catch {
    throw new AuthApiError(
      "Received an invalid server response.",
      "INVALID_RESPONSE",
      502,
    );
  }

  if (
    response.status === 401 &&
    !json.success &&
    json.error.code === "AUTH_TOKEN_EXPIRED" &&
    retryOnExpired
  ) {
    const refreshRes = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (refreshRes.ok) {
      return apiFetch<T>(path, init, false);
    }
  }

  if (!response.ok || !json.success) {
    const err = !json.success ? json.error : null;
    throw new AuthApiError(
      err?.message || "Request failed.",
      err?.code || "API_ERROR",
      response.status,
    );
  }

  return json.data;
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<PublicUser> {
  const data = await apiFetch<{ user: PublicUser }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<PublicUser> {
  const data = await apiFetch<{ user: PublicUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function logoutUser(): Promise<void> {
  await apiFetch<{ loggedOut: boolean }>("/api/auth/logout", {
    method: "POST",
  });
}

export async function logoutAllSessions(): Promise<void> {
  await apiFetch<{ loggedOutAll: boolean }>("/api/auth/logout-all", {
    method: "POST",
  });
}

export async function fetchCurrentUser(): Promise<PublicUser | null> {
  try {
    const data = await apiFetch<{ user: PublicUser }>("/api/auth/me");
    return data.user;
  } catch (err) {
    if (err instanceof AuthApiError && err.statusCode === 401) {
      return null;
    }
    throw err;
  }
}

export async function requestPasswordReset(email: string): Promise<{
  emailConfigured: boolean;
  message: string;
}> {
  return apiFetch("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(payload: {
  token: string;
  password: string;
  confirmPassword: string;
}): Promise<void> {
  await apiFetch("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateUserProfile(payload: {
  name: string;
  avatarUrl?: string | null;
}): Promise<PublicUser> {
  const data = await apiFetch<{ user: PublicUser }>("/api/users/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function changeUserPassword(payload: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<void> {
  await apiFetch("/api/users/me/password", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteUserAccount(): Promise<void> {
  await apiFetch("/api/users/me", { method: "DELETE" });
}

export async function saveProfileRecord(payload: {
  displayName: string;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  availablePlatforms: ("github" | "linkedin")[];
  avatarUrl?: string | null;
  summary?: string | null;
}): Promise<SavedProfileItem> {
  return apiFetch<SavedProfileItem>("/api/saved-profiles", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function listSavedProfiles(): Promise<{
  items: SavedProfileItem[];
  total: number;
}> {
  return apiFetch("/api/saved-profiles");
}

export async function deleteSavedProfile(id: string): Promise<void> {
  await apiFetch(`/api/saved-profiles/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function saveReportRecord(payload: {
  savedProfileId?: string | null;
  title: string;
  profileName: string;
  reportType: "github_only" | "linkedin_only" | "combined";
  reportPayload: UnifiedReportResponse;
  aiAnalysis?: AiProfileAnalysisResponse | null;
  sourceRefs?: string[];
}): Promise<SavedReportDetail> {
  return apiFetch<SavedReportDetail>("/api/reports", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function listSavedReports(): Promise<{
  items: SavedReportSummary[];
  total: number;
}> {
  return apiFetch("/api/reports");
}

export async function getSavedReportById(
  id: string,
): Promise<SavedReportDetail> {
  return apiFetch<SavedReportDetail>(`/api/reports/${encodeURIComponent(id)}`);
}

export async function deleteSavedReport(id: string): Promise<void> {
  await apiFetch(`/api/reports/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function downloadSavedReportPdfById(id: string): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/api/reports/${encodeURIComponent(id)}/pdf`,
    {
      method: "GET",
      credentials: "include",
    },
  );
  if (!response.ok) {
    throw new AuthApiError("Failed to download saved PDF.", "PDF_ERROR", response.status);
  }
  const disposition = response.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename="([^"]+)"/i);
  const filename = match?.[1] || `profilescope-report-${id}.pdf`;
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export async function listPdfHistory(): Promise<{ items: PdfExportItem[] }> {
  return apiFetch("/api/reports/pdfs/history");
}

export async function deletePdfHistoryItem(pdfId: string): Promise<void> {
  await apiFetch(`/api/reports/pdfs/${encodeURIComponent(pdfId)}`, {
    method: "DELETE",
  });
}

export async function saveComparisonRecord(payload: {
  profileALabel: string;
  profileBLabel: string;
  comparisonPayload: CompareProfilesResponse;
  sourceAvailability?: Record<string, unknown>;
}): Promise<{ id: string }> {
  return apiFetch("/api/comparisons", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function listSavedComparisons(): Promise<{
  items: SavedComparisonSummary[];
  total: number;
}> {
  return apiFetch("/api/comparisons");
}

export async function getSavedComparisonById(id: string): Promise<{
  id: string;
  comparisonPayload: CompareProfilesResponse;
}> {
  return apiFetch(`/api/comparisons/${encodeURIComponent(id)}`);
}

export async function deleteSavedComparison(id: string): Promise<void> {
  await apiFetch(`/api/comparisons/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function listUserActivity(): Promise<{
  items: UserActivityItem[];
}> {
  return apiFetch("/api/users/me/activity");
}
