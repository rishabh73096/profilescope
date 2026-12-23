import type {
  NormalizedGitHubAnalysis,
  NormalizedGitHubEvent,
  NormalizedGitHubRepository,
} from "@/types/github";
import type {
  ActivityDailyPoint,
  ActivityTimelineItem,
  LanguageStat,
  OverviewMetrics,
  RepositoryDistributionItem,
  RepositoryFilterState,
} from "@/types/analytics";

const CHART_COLORS = [
  "#2E7D32",
  "#0284C7",
  "#0D9488",
  "#D97706",
  "#4F46E5",
  "#DB2777",
  "#65A30D",
  "#64748B",
];

export function computeOverviewMetrics(
  analysis: NormalizedGitHubAnalysis,
): OverviewMetrics {
  const repos = analysis.repositories;

  let totalStars = 0;
  let totalForks = 0;
  let originalRepos = 0;
  let forkedRepos = 0;
  let archivedRepos = 0;
  let activeOriginalRepos = 0;

  for (const repo of repos) {
    totalStars += repo.stargazersCount;
    totalForks += repo.forksCount;
    if (repo.fork) {
      forkedRepos += 1;
    } else {
      originalRepos += 1;
      if (!repo.archived) {
        activeOriginalRepos += 1;
      }
    }
    if (repo.archived) {
      archivedRepos += 1;
    }
  }

  return {
    publicRepos: analysis.profile.publicRepos,
    analyzedReposCount: repos.length,
    totalStars,
    totalForks,
    followers: analysis.profile.followers,
    following: analysis.profile.following,
    originalRepos,
    forkedRepos,
    archivedRepos,
    activeOriginalRepos,
  };
}

export function computeRepositoryDistribution(
  metrics: OverviewMetrics,
): RepositoryDistributionItem[] {
  const items: RepositoryDistributionItem[] = [
    { name: "Original (Active)", count: metrics.activeOriginalRepos, fill: "#2E7D32" },
    { name: "Forked", count: metrics.forkedRepos, fill: "#0284C7" },
    { name: "Archived", count: metrics.archivedRepos, fill: "#64748B" },
  ];
  return items.filter((item) => item.count > 0);
}

export function computeLanguageStats(
  analysis: NormalizedGitHubAnalysis,
): {
  stats: LanguageStat[];
  totalBytes: number;
} {
  const entries = Object.entries(analysis.languages.totalBytes).filter(
    ([, bytes]) => typeof bytes === "number" && Number.isFinite(bytes) && bytes > 0,
  );

  if (entries.length === 0) {
    return { stats: [], totalBytes: 0 };
  }

  const totalBytes = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (totalBytes <= 0) {
    return { stats: [], totalBytes: 0 };
  }

  // Count how many repositories use each language from byRepository map
  const repoCounts = new Map<string, number>();
  for (const langMap of Object.values(analysis.languages.byRepository)) {
    for (const [lang, bytes] of Object.entries(langMap)) {
      if (bytes > 0) {
        repoCounts.set(lang, (repoCounts.get(lang) ?? 0) + 1);
      }
    }
  }

  const sorted = entries.sort(([, a], [, b]) => b - a);
  const stats: LanguageStat[] = sorted.map(([name, bytes], index) => ({
    name,
    bytes,
    percentage: (bytes / totalBytes) * 100,
    repoCount: repoCounts.get(name) ?? 0,
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));

  return { stats, totalBytes };
}

export function filterAndSortRepositories(
  repositories: NormalizedGitHubRepository[],
  filters: RepositoryFilterState,
): NormalizedGitHubRepository[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = repositories.filter((repo) => {
    if (query) {
      const nameMatch = repo.name.toLowerCase().includes(query);
      const descMatch = (repo.description ?? "").toLowerCase().includes(query);
      if (!nameMatch && !descMatch) return false;
    }

    if (filters.language !== "all") {
      if ((repo.language ?? "") !== filters.language) return false;
    }

    if (filters.origin === "original" && repo.fork) return false;
    if (filters.origin === "fork" && !repo.fork) return false;

    if (filters.archive === "active" && repo.archived) return false;
    if (filters.archive === "archived" && !repo.archived) return false;

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === "stars") {
      return b.stargazersCount - a.stargazersCount || b.forksCount - a.forksCount;
    }
    if (filters.sortBy === "forks") {
      return b.forksCount - a.forksCount || b.stargazersCount - a.stargazersCount;
    }
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export function getTopRepositories(
  repositories: NormalizedGitHubRepository[],
  limit = 5,
): {
  mostStarred: NormalizedGitHubRepository[];
  mostForked: NormalizedGitHubRepository[];
  recentlyUpdated: NormalizedGitHubRepository[];
} {
  const mostStarred = [...repositories]
    .sort((a, b) => b.stargazersCount - a.stargazersCount)
    .slice(0, limit);

  const mostForked = [...repositories]
    .sort((a, b) => b.forksCount - a.forksCount)
    .slice(0, limit);

  const recentlyUpdated = [...repositories]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
    .slice(0, limit);

  return { mostStarred, mostForked, recentlyUpdated };
}

function classifyEvent(
  type: string,
): Exclude<ActivityTimelineItem["category"], "all"> {
  if (type === "PushEvent") return "push";
  if (type.includes("PullRequest")) return "pull_request";
  if (type.includes("Issue")) return "issues";
  return "repository";
}

function describeEvent(event: NormalizedGitHubEvent): string {
  switch (event.type) {
    case "PushEvent": {
      const commits = event.metadata.commitCount;
      return commits
        ? `Pushed ${commits} commit${commits === 1 ? "" : "s"} to ${event.repoName}`
        : `Pushed updates to ${event.repoName}`;
    }
    case "PullRequestEvent":
      return `${event.metadata.action ? `${event.metadata.action} a` : "Updated a"} pull request in ${event.repoName}`;
    case "PullRequestReviewEvent":
      return `Reviewed a pull request in ${event.repoName}`;
    case "IssuesEvent":
      return `${event.metadata.action ? `${event.metadata.action} an` : "Updated an"} issue in ${event.repoName}`;
    case "IssueCommentEvent":
      return `Commented on an issue in ${event.repoName}`;
    case "CreateEvent":
      return `Created ${event.metadata.refType ?? "resource"} in ${event.repoName}`;
    case "DeleteEvent":
      return `Deleted ${event.metadata.refType ?? "resource"} in ${event.repoName}`;
    case "WatchEvent":
      return `Starred ${event.repoName}`;
    case "ForkEvent":
      return `Forked ${event.repoName}`;
    default:
      return `${event.type.replace(/Event$/, "")} activity in ${event.repoName}`;
  }
}

export function buildActivityTimeline(
  events: NormalizedGitHubEvent[],
): ActivityTimelineItem[] {
  return [...events]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .map((event) => ({
      id: event.id,
      type: event.type,
      category: classifyEvent(event.type),
      repoName: event.repoName,
      repoUrl: `https://github.com/${event.repoName}`,
      createdAt: event.createdAt,
      description: describeEvent(event),
    }));
}

export function buildActivityDailySeries(
  events: NormalizedGitHubEvent[],
): ActivityDailyPoint[] {
  if (events.length === 0) return [];

  const byDate = new Map<string, number>();
  for (const event of events) {
    const dateKey = event.createdAt.slice(0, 10);
    byDate.set(dateKey, (byDate.get(dateKey) ?? 0) + 1);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({
      date,
      label: date.slice(5),
      events: count,
    }));
}
