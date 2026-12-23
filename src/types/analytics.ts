export type DashboardSectionId =
  | "overview"
  | "repositories"
  | "languages"
  | "activity"
  | "top-projects"
  | "insights";

export interface OverviewMetrics {
  publicRepos: number;
  analyzedReposCount: number;
  totalStars: number;
  totalForks: number;
  followers: number;
  following: number;
  originalRepos: number;
  forkedRepos: number;
  archivedRepos: number;
  activeOriginalRepos: number;
}

export interface RepositoryDistributionItem {
  name: string;
  count: number;
  fill: string;
}

export interface LanguageStat {
  name: string;
  bytes: number;
  percentage: number;
  repoCount: number;
  color: string;
}

export type ActivityCategory =
  | "all"
  | "push"
  | "pull_request"
  | "issues"
  | "repository";

export interface ActivityTimelineItem {
  id: string;
  type: string;
  category: Exclude<ActivityCategory, "all">;
  repoName: string;
  repoUrl: string;
  createdAt: string;
  description: string;
}

export interface ActivityDailyPoint {
  date: string;
  label: string;
  events: number;
}

export type RepositorySortField = "stars" | "forks" | "updated";
export type RepositoryOriginFilter = "all" | "original" | "fork";
export type RepositoryArchiveFilter = "all" | "active" | "archived";

export interface RepositoryFilterState {
  search: string;
  language: string;
  origin: RepositoryOriginFilter;
  archive: RepositoryArchiveFilter;
  sortBy: RepositorySortField;
}

export interface DeveloperInsight {
  id: string;
  statement: string;
  basis: string;
}
