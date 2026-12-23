export type SupportedPlatform = "linkedin" | "github";

export type DetectionStatus =
  | "empty"
  | "valid"
  | "invalid_format"
  | "unsupported_platform"
  | "invalid_linkedin_path"
  | "invalid_github_path";

export interface ProfileDetectionResult {
  status: DetectionStatus;
  platform: SupportedPlatform | null;
  username: string | null;
  normalizedUrl: string | null;
  errorMessage: string | null;
}
