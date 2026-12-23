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
    <section className="rounded-2xl border border-white/[0.08] bg-[#111827]/70 p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={profile.avatarUrl}
            alt={`${profile.name || profile.username} avatar`}
            width={80}
            height={80}
            className="h-20 w-20 shrink-0 rounded-2xl border border-white/[0.12] bg-[#080B12] object-cover"
          />

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="text-xl font-semibold text-[#F8FAFC] sm:text-2xl">
                {profile.name || profile.username}
              </h2>
              <span className="font-mono text-sm text-slate-400">
                @{profile.username}
              </span>
            </div>

            {profile.bio ? (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                {profile.bio}
              </p>
            ) : (
              <p className="mt-2 text-sm italic text-slate-500">
                No public bio provided.
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-slate-500" />
                {profile.company ?? "No company listed"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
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
                  className="inline-flex items-center gap-1.5 text-blue-300 hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>{profile.website}</span>
                </a>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-slate-500" />
                <strong className="font-mono text-slate-200">
                  {profile.followers.toLocaleString()}
                </strong>{" "}
                followers ·{" "}
                <strong className="font-mono text-slate-200">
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
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-white/[0.1] bg-[#080B12] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/[0.2] hover:text-white"
        >
          <span>Open on GitHub</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
