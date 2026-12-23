import {
  Building2,
  ExternalLink,
  Globe,
  MapPin,
  Users,
} from "lucide-react";
import type { NormalizedGitHubProfile } from "@/types/github";

interface ProfileHeaderProps {
  profile: NormalizedGitHubProfile;
}

export function ProfileHeader({ profile }: ProfileHeaderProps) {
  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={profile.avatarUrl}
            alt={`${profile.name || profile.username} avatar`}
            width={80}
            height={80}
            className="h-20 w-20 shrink-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] object-cover"
          />

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                {profile.name || profile.username}
              </h2>
              <span className="font-mono text-sm text-[var(--text-secondary)]">
                @{profile.username}
              </span>
            </div>

            {profile.bio ? (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                {profile.bio}
              </p>
            ) : (
              <p className="mt-2 text-sm italic text-[var(--text-muted)]">
                No public bio provided.
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                {profile.company ?? "No company listed"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                {profile.location ?? "No location listed"}
              </span>
              {profile.website ? (
                <a
                  href={
                    profile.website.startsWith("http")
                      ? profile.website
                      : `https://${profile.website}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[var(--accent-text)] hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>{profile.website}</span>
                </a>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                <strong className="font-mono text-[var(--text-primary)]">
                  {profile.followers.toLocaleString()}
                </strong>{" "}
                followers ·{" "}
                <strong className="font-mono text-[var(--text-primary)]">
                  {profile.following.toLocaleString()}
                </strong>{" "}
                following
              </span>
            </div>
          </div>
        </div>

        <a
          href={profile.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)]"
        >
          <span>Open on GitHub</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
