import { ExternalLink, GitFork, Star } from "lucide-react";
import { getTopRepositories } from "@/lib/github/aggregations";
import type { NormalizedGitHubRepository } from "@/types/github";

interface TopRepositoriesSectionProps {
  repositories: NormalizedGitHubRepository[];
}

function RepoColumn({
  title,
  repos,
}: {
  title: string;
  repos: NormalizedGitHubRepository[];
}) {
  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>

      {repos.length === 0 ? (
        <p className="mt-4 text-xs text-[var(--text-secondary)]">
          No repositories available.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--border-subtle)]">
          {repos.map((repo) => (
            <li key={repo.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-2">
                <a
                  href={repo.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)]"
                >
                  <span className="break-all">{repo.name}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                </a>
                <span className="shrink-0 font-mono text-[10px] text-[var(--text-secondary)]">
                  {repo.language ?? "—"}
                </span>
              </div>

              <p className="mt-1 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
                {repo.description ?? "No description provided."}
              </p>

              <div className="mt-2 flex items-center gap-3 font-mono text-[11px] text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3 w-3 text-amber-400" />
                  {repo.stargazersCount.toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-1">
                  <GitFork className="h-3 w-3 text-[var(--accent-text)]" />
                  {repo.forksCount.toLocaleString()}
                </span>
                <span>{new Date(repo.updatedAt).toLocaleDateString()}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function TopRepositoriesSection({
  repositories,
}: TopRepositoriesSectionProps) {
  const { mostStarred, mostForked, recentlyUpdated } = getTopRepositories(
    repositories,
    5,
  );

  return (
    <section id="section-top-projects" className="scroll-mt-20 space-y-5">
      <h2 className="text-lg font-semibold text-[var(--text-primary)]">Top Repositories</h2>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <RepoColumn title="Most Starred" repos={mostStarred} />
        <RepoColumn title="Most Forked" repos={mostForked} />
        <RepoColumn title="Recently Updated" repos={recentlyUpdated} />
      </div>
    </section>
  );
}
