import type { NormalizedGitHubAnalysis } from "@/types/github";
import type {
  DeveloperInsight,
  LanguageStat,
  OverviewMetrics,
} from "@/types/analytics";

const STALE_THRESHOLD_DAYS = 180;

export function generateDeveloperInsights(
  analysis: NormalizedGitHubAnalysis,
  metrics: OverviewMetrics,
  languageStats: LanguageStat[],
  referenceNowMs = Date.now(),
): DeveloperInsight[] {
  const insights: DeveloperInsight[] = [];

  if (analysis.repositories.length === 0) {
    insights.push({
      id: "no-repos",
      statement:
        "No public repositories were returned in the analyzed dataset.",
      basis: "Based on public repository count returned by the GitHub API.",
    });
    return insights;
  }

  // 1. Most represented language by byte count
  if (languageStats.length > 0) {
    const topLang = languageStats[0];
    insights.push({
      id: "top-language",
      statement: `${topLang.name} is the most represented language in the analyzed repositories (${topLang.percentage.toFixed(1)}% of measured code bytes).`,
      basis: `Calculated from ${topLang.bytes.toLocaleString()} bytes across analyzed non-forked repositories.`,
    });
  }

  // 2. Original vs forked repositories
  if (metrics.originalRepos > metrics.forkedRepos) {
    insights.push({
      id: "repo-origin-original",
      statement: `The analyzed profile contains more original repositories (${metrics.originalRepos}) than forked repositories (${metrics.forkedRepos}).`,
      basis: `Derived from ${metrics.analyzedReposCount} analyzed repositories.`,
    });
  } else if (metrics.forkedRepos > metrics.originalRepos) {
    insights.push({
      id: "repo-origin-forked",
      statement: `The analyzed profile contains more forked repositories (${metrics.forkedRepos}) than original repositories (${metrics.originalRepos}).`,
      basis: `Derived from ${metrics.analyzedReposCount} analyzed repositories.`,
    });
  } else {
    insights.push({
      id: "repo-origin-balanced",
      statement: `The analyzed repositories are evenly split between original (${metrics.originalRepos}) and forked (${metrics.forkedRepos}) projects.`,
      basis: `Derived from ${metrics.analyzedReposCount} analyzed repositories.`,
    });
  }

  // 3. Top repository by stars
  const topStarred = [...analysis.repositories].sort(
    (a, b) => b.stargazersCount - a.stargazersCount,
  )[0];
  if (topStarred && topStarred.stargazersCount > 0) {
    insights.push({
      id: "top-starred-repo",
      statement: `The top repository by stars is ${topStarred.name} with ${topStarred.stargazersCount.toLocaleString()} star${topStarred.stargazersCount === 1 ? "" : "s"}.`,
      basis: "Ranked by stargazers_count across analyzed repositories.",
    });
  }

  // 4. Archived or stale repository observation
  const staleCutoffMs =
    referenceNowMs - STALE_THRESHOLD_DAYS * 24 * 60 * 60 * 1000;
  const staleRepos = analysis.repositories.filter(
    (repo) => new Date(repo.updatedAt).getTime() < staleCutoffMs,
  );

  if (metrics.archivedRepos > 0) {
    insights.push({
      id: "archived-repos",
      statement: `${metrics.archivedRepos} of ${metrics.analyzedReposCount} analyzed repositories are marked as archived.`,
      basis: "Checked repository archived metadata.",
    });
  } else if (staleRepos.length > 0) {
    insights.push({
      id: "stale-repos",
      statement: `${staleRepos.length} of ${metrics.analyzedReposCount} analyzed repositories have not been updated in the last ${STALE_THRESHOLD_DAYS} days.`,
      basis: "Compared repository updated_at timestamps against current date.",
    });
  }

  return insights;
}
