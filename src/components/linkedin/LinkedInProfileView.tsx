"use client";

import { useRouter } from "next/navigation";
import {
  Award,
  Briefcase,
  Building2,
  Edit3,
  ExternalLink,
  GraduationCap,
  MapPin,
  RotateCcw,
  ScanSearch,
} from "lucide-react";
import { LinkedInIcon } from "@/components/profile/PlatformIcons";
import { saveAnalysisInputToSession } from "@/lib/analysis/api";
import { calculateTotalExperienceLabel } from "@/lib/linkedin/api";
import type { NormalizedLinkedInProfile } from "@/types/linkedin";

interface LinkedInProfileViewProps {
  profile: NormalizedLinkedInProfile;
  onEdit: () => void;
  onReset: () => void;
}

const SOURCE_LABELS: Record<NormalizedLinkedInProfile["meta"]["source"], string> = {
  pdf_upload: "User-Provided PDF Export",
  manual_input: "User-Provided Manual Input",
  linkedin_oauth: "Official LinkedIn OAuth",
};

export function LinkedInProfileView({
  profile,
  onEdit,
  onReset,
}: LinkedInProfileViewProps) {
  const router = useRouter();
  const { basic, experience, education, skills, certifications, additional, meta } =
    profile;
  const totalExperience = calculateTotalExperienceLabel(experience);

  const handleAnalyzeWithAi = () => {
    const slug = (basic.fullName || "profile")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "profile";
    const profileId = `linkedin-${slug}`;
    saveAnalysisInputToSession(profileId, { linkedin: profile });
    router.push(`/dashboard/analysis/${encodeURIComponent(profileId)}`);
  };

  const handleViewReport = () => {
    const slug = (basic.fullName || "profile")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "profile";
    const profileId = `linkedin-${slug}`;
    saveAnalysisInputToSession(profileId, { linkedin: profile });
    router.push(`/dashboard/report/${encodeURIComponent(profileId)}`);
  };

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[var(--accent-text)] bg-[var(--accent-mint)] px-3 py-1 font-mono text-xs text-[var(--accent-text)]">
            Source: {SOURCE_LABELS[meta.source]}
          </span>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            Imported {new Date(meta.importedAt).toLocaleString()}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAnalyzeWithAi}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-mint)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 cursor-pointer"
          >
            <ScanSearch className="h-3.5 w-3.5" />
            <span>Generate AI Analysis</span>
          </button>
          <button
            type="button"
            onClick={handleViewReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-subtle)] cursor-pointer"
          >
            <span>Unified Report</span>
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-subtle)] cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit Data</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>New Import</span>
          </button>
        </div>
      </div>

      {/* Level 1: Basic Profile */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
              <LinkedInIcon className="h-7 w-7 text-[var(--accent-text)]" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                {basic.fullName ?? "Not available"}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {basic.headline ?? "Headline not available"}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  {basic.currentPosition && basic.currentCompany
                    ? `${basic.currentPosition} at ${basic.currentCompany}`
                    : (basic.currentCompany ??
                      basic.currentPosition ??
                      "Current role not available")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  {basic.location ?? "Location not available"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  Experience:{" "}
                  <strong className="font-mono text-[var(--text-primary)]">
                    {totalExperience ?? "Not available"}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {basic.profileUrl ? (
            <a
              href={basic.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-subtle)]"
            >
              <span>LinkedIn URL</span>
              <ExternalLink className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
            </a>
          ) : null}
        </div>

        <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
          <h3 className="text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
            About / Summary
          </h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
            {basic.about ?? "Not available"}
          </p>
        </div>
      </section>

      {/* Level 2: Experience */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h3 className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
          <Briefcase className="h-4 w-4 text-[var(--accent-text)]" />
          <span>Professional Experience</span>
        </h3>

        {experience.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--text-secondary)]">Not available</p>
        ) : (
          <div className="mt-4 divide-y divide-[var(--border-subtle)]">
            {experience.map((exp, idx) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {exp.jobTitle ?? "Role not available"}
                  </p>
                  <span className="font-mono text-xs text-[var(--text-secondary)]">
                    {exp.startDate ?? "Unknown"} —{" "}
                    {exp.isCurrent ? "Present" : (exp.endDate ?? "Unknown")}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {exp.companyName ?? "Company not available"}
                  {exp.location ? ` · ${exp.location}` : ""}
                </p>
                {exp.description ? (
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[var(--text-secondary)]">
                    {exp.description}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Level 3 & 4: Education, Skills & Certifications */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h3 className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
            <GraduationCap className="h-4 w-4 text-[var(--accent-text)]" />
            <span>Education</span>
          </h3>
          {education.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--text-secondary)]">Not available</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {education.map((edu, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                >
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {edu.institutionName ?? "Institution not available"}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(", ") ||
                      "Degree details not available"}
                  </p>
                  {edu.startYear || edu.endYear ? (
                    <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                      {edu.startYear ?? "?"} – {edu.endYear ?? "Present"}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">Skills</h3>
            {skills.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--text-secondary)]">Not available</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-5">
            <h3 className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
              <Award className="h-4 w-4 text-[var(--accent-text)]" />
              <span>Certifications</span>
            </h3>
            {certifications.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--text-secondary)]">Not available</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {certifications.map((cert, idx) => (
                  <li key={idx} className="text-xs text-[var(--text-secondary)]">
                    <span className="font-medium text-white">
                      {cert.name ?? "Unnamed certification"}
                    </span>
                    {cert.issuingOrganization
                      ? ` — ${cert.issuingOrganization}`
                      : ""}
                    {cert.issueDate ? ` (${cert.issueDate})` : ""}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Level 5: Additional Information */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          Additional Information
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <span className="text-[var(--text-muted)]">Languages:</span>
            <p className="mt-1 text-[var(--text-secondary)]">
              {additional.languages.length > 0
                ? additional.languages.join(", ")
                : "Not available"}
            </p>
          </div>
          <div>
            <span className="text-[var(--text-muted)]">Projects:</span>
            <p className="mt-1 text-[var(--text-secondary)]">
              {additional.projects.length > 0
                ? additional.projects.join(", ")
                : "Not available"}
            </p>
          </div>
          <div>
            <span className="text-[var(--text-muted)]">Awards & Honors:</span>
            <p className="mt-1 text-[var(--text-secondary)]">
              {additional.awards.length > 0
                ? additional.awards.join(", ")
                : "Not available"}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
