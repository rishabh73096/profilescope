import type { ProfileDetectionResult } from "@/types/profile";

const GITHUB_RESERVED_SEGMENTS = new Set([
  "about",
  "account",
  "apps",
  "blog",
  "codespaces",
  "collections",
  "contact",
  "copilot",
  "customer-stories",
  "dashboard",
  "enterprise",
  "events",
  "explore",
  "features",
  "gist",
  "gists",
  "issues",
  "join",
  "login",
  "logout",
  "marketplace",
  "new",
  "notifications",
  "organizations",
  "orgs",
  "pricing",
  "pulls",
  "readme",
  "search",
  "security",
  "settings",
  "signup",
  "sponsors",
  "team",
  "topics",
  "trending",
  "users",
]);

const GITHUB_USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;
const LINKEDIN_SLUG_REGEX = /^[a-zA-Z0-9-_%]{3,100}$/;

function parseCandidateUrl(rawInput: string): URL | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Reject inputs with spaces
  if (/\s/.test(trimmed)) return null;

  // Reject explicit non-http(s) schemes
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return null;
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const url = new URL(withProtocol);
    if (!url.hostname || !url.hostname.includes(".")) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

export function detectProfileUrl(rawInput: string): ProfileDetectionResult {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      status: "empty",
      platform: null,
      username: null,
      normalizedUrl: null,
      errorMessage: null,
    };
  }

  const parsed = parseCandidateUrl(trimmed);
  if (!parsed) {
    return {
      status: "invalid_format",
      platform: null,
      username: null,
      normalizedUrl: null,
      errorMessage:
        "Enter a valid URL (for example, https://linkedin.com/in/username or https://github.com/username).",
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const segments = parsed.pathname
    .split("/")
    .map((segment) => segment.trim())
    .filter(Boolean);

  // LinkedIn detection: linkedin.com/in/username
  if (hostname === "linkedin.com" || hostname.endsWith(".linkedin.com")) {
    if (segments.length === 2 && segments[0].toLowerCase() === "in") {
      const username = decodeURIComponent(segments[1]);
      if (LINKEDIN_SLUG_REGEX.test(segments[1])) {
        return {
          status: "valid",
          platform: "linkedin",
          username,
          normalizedUrl: `https://www.linkedin.com/in/${segments[1]}`,
          errorMessage: null,
        };
      }
    }

    return {
      status: "invalid_linkedin_path",
      platform: "linkedin",
      username: null,
      normalizedUrl: null,
      errorMessage:
        "Only personal LinkedIn profile URLs are supported (linkedin.com/in/username). Company pages, feeds, and subpages are not supported.",
    };
  }

  // GitHub detection: github.com/username
  if (hostname === "github.com" || hostname === "www.github.com") {
    if (segments.length === 1) {
      const username = segments[0];
      if (
        !GITHUB_RESERVED_SEGMENTS.has(username.toLowerCase()) &&
        GITHUB_USERNAME_REGEX.test(username)
      ) {
        return {
          status: "valid",
          platform: "github",
          username,
          normalizedUrl: `https://github.com/${username}`,
          errorMessage: null,
        };
      }
    }

    if (segments.length >= 2) {
      return {
        status: "invalid_github_path",
        platform: "github",
        username: null,
        normalizedUrl: null,
        errorMessage:
          "Enter a GitHub profile URL (github.com/username), not a repository or subpage URL.",
      };
    }

    return {
      status: "invalid_github_path",
      platform: "github",
      username: null,
      normalizedUrl: null,
      errorMessage:
        "Enter a valid GitHub profile URL (for example, github.com/username).",
    };
  }

  return {
    status: "unsupported_platform",
    platform: null,
    username: null,
    normalizedUrl: null,
    errorMessage:
      "Unsupported platform. ProfileScope currently supports LinkedIn (linkedin.com/in/username) and GitHub (github.com/username) profile URLs.",
  };
}
