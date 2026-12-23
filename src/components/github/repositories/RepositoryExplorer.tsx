"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GitFork,
  Search,
  Star,
} from "lucide-react";
import { filterAndSortRepositories } from "@/lib/github/aggregations";
import type {
  RepositoryArchiveFilter,
  RepositoryOriginFilter,
  RepositorySortField,
} from "@/types/analytics";
import type { NormalizedGitHubRepository } from "@/types/github";

interface RepositoryExplorerProps {
  repositories: NormalizedGitHubRepository[];
}

const PAGE_SIZE = 10;

export function RepositoryExplorer({ repositories }: RepositoryExplorerProps) {
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("all");
  const [origin, setOrigin] = useState<RepositoryOriginFilter>("all");
  const [archive, setArchive] = useState<RepositoryArchiveFilter>("all");
  const [sortBy, setSortBy] = useState<RepositorySortField>("updated");
  const [page, setPage] = useState(1);

  const availableLanguages = useMemo(() => {
    const set = new Set<string>();
    for (const repo of repositories) {
      if (repo.language) set.add(repo.language);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [repositories]);

  const filteredRepos = useMemo(
    () =>
      filterAndSortRepositories(repositories, {
        search,
        language,
        origin,
        archive,
        sortBy,
      }),
    [repositories, search, language, origin, archive, sortBy],
  );

  const totalPages = Math.max(1, Math.ceil(filteredRepos.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRepos = filteredRepos.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const resetPage = () => setPage(1);

  return (
    <section id="section-repositories" className="scroll-mt-20 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Repository Explorer
        </h2>
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {filteredRepos.length} of {repositories.length} repositories
        </span>
      </div>

      {/* Filters & Search */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetPage();
            }}
            placeholder="Search name or description..."
            aria-label="Search repositories"
            className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pr-3 pl-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none"
          />
        </div>

        <select
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value);
            resetPage();
          }}
          aria-label="Filter by programming language"
          className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-text)] focus:outline-none"
        >
          <option value="all">All languages</option>
          {availableLanguages.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>

        <select
          value={origin}
          onChange={(e) => {
            setOrigin(e.target.value as RepositoryOriginFilter);
            resetPage();
          }}
          aria-label="Filter by original or forked"
          className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-text)] focus:outline-none"
        >
          <option value="all">All origins</option>
          <option value="original">Original only</option>
          <option value="fork">Forks only</option>
        </select>

        <select
          value={archive}
          onChange={(e) => {
            setArchive(e.target.value as RepositoryArchiveFilter);
            resetPage();
          }}
          aria-label="Filter by archive status"
          className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-text)] focus:outline-none"
        >
          <option value="all">All statuses</option>
          <option value="active">Active only</option>
          <option value="archived">Archived only</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value as RepositorySortField);
            resetPage();
          }}
          aria-label="Sort repositories"
          className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-text)] focus:outline-none"
        >
          <option value="updated">Sort: Recently updated</option>
          <option value="stars">Sort: Most stars</option>
          <option value="forks">Sort: Most forks</option>
        </select>
      </div>

      {/* Empty State */}
      {paginatedRepos.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
          {repositories.length === 0
            ? "This GitHub profile has no public repositories."
            : "No repositories match the current search or filter criteria."}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] md:block">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  <th className="px-4 py-3 font-medium">Repository</th>
                  <th className="px-4 py-3 font-medium">Description</th>
                  <th className="px-4 py-3 font-medium">Language</th>
                  <th className="px-4 py-3 text-right font-medium">Stars</th>
                  <th className="px-4 py-3 text-right font-medium">Forks</th>
                  <th className="px-4 py-3 text-right font-medium">Issues</th>
                  <th className="px-4 py-3 font-medium">Updated</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {paginatedRepos.map((repo) => (
                  <tr
                    key={repo.id}
                    className="transition-colors hover:bg-[var(--bg-elevated)]"
                  >
                    <td className="px-4 py-3.5 font-medium text-[var(--text-primary)]">
                      <a
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 hover:text-[var(--accent-text)]"
                      >
                        <span>{repo.name}</span>
                        <ExternalLink className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                      </a>
                    </td>
                    <td className="max-w-xs px-4 py-3.5 text-[var(--text-secondary)]">
                      <span className="line-clamp-2">
                        {repo.description ?? "No description"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[var(--text-secondary)]">
                      {repo.language ?? "—"}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[var(--text-primary)]">
                      {repo.stargazersCount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[var(--text-primary)]">
                      {repo.forksCount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[var(--text-secondary)]">
                      {repo.openIssuesCount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                      {new Date(repo.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {repo.fork ? (
                          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent-text)]">
                            Fork
                          </span>
                        ) : (
                          <span className="rounded border border-[var(--accent-text)] bg-[var(--accent-mint)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent-text)]">
                            Original
                          </span>
                        )}
                        {repo.archived ? (
                          <span className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-800 dark:text-amber-300">
                            Archived
                          </span>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="space-y-3 md:hidden">
            {paginatedRepos.map((repo) => (
              <article
                key={repo.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <a
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]"
                  >
                    <span>{repo.name}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  </a>
                  <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                    {repo.archived ? "Archived" : repo.fork ? "Fork" : "Original"}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                  {repo.description ?? "No description"}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
                  <span>{repo.language ?? "Unknown"}</span>
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5" />
                    {repo.stargazersCount.toLocaleString()}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitFork className="h-3.5 w-3.5" />
                    {repo.forksCount.toLocaleString()}
                  </span>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)]">
              <span>
                Page {safePage} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
