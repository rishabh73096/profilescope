"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Loader2, Plus, Trash2 } from "lucide-react";
import {
  LinkedInApiClientError,
  submitManualLinkedInImport,
} from "@/lib/linkedin/api";
import type {
  LinkedInEducation,
  LinkedInExperience,
  NormalizedLinkedInProfile,
} from "@/types/linkedin";

interface LinkedInManualFormProps {
  profileUrlHint?: string | null;
  onImported: (profile: NormalizedLinkedInProfile) => void;
}

export function LinkedInManualForm({
  profileUrlHint,
  onImported,
}: LinkedInManualFormProps) {
  const [fullName, setFullName] = useState("");
  const [headline, setHeadline] = useState("");
  const [profileUrl, setProfileUrl] = useState(profileUrlHint ?? "");
  const [location, setLocation] = useState("");
  const [currentPosition, setCurrentPosition] = useState("");
  const [currentCompany, setCurrentCompany] = useState("");
  const [about, setAbout] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [experiences, setExperiences] = useState<LinkedInExperience[]>([
    {
      jobTitle: "",
      companyName: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      description: "",
    },
  ]);
  const [education, setEducation] = useState<LinkedInEducation[]>([
    {
      institutionName: "",
      degree: "",
      fieldOfStudy: "",
      startYear: "",
      endYear: "",
    },
  ]);
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!consent) {
      setError("Please confirm consent before importing manual profile data.");
      return;
    }

    if (!fullName.trim()) {
      setError("Full name is required for manual profile import.");
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanedExperiences = experiences.filter(
        (exp) => exp.jobTitle?.trim() || exp.companyName?.trim(),
      );
      const cleanedEducation = education.filter((edu) =>
        edu.institutionName?.trim(),
      );
      const skills = skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const profile = await submitManualLinkedInImport({
        consent: true,
        basic: {
          fullName: fullName.trim() || null,
          headline: headline.trim() || null,
          profileUrl: profileUrl.trim() || null,
          profileImage: null,
          location: location.trim() || null,
          about: about.trim() || null,
          currentCompany: currentCompany.trim() || null,
          currentPosition: currentPosition.trim() || null,
        },
        experience: cleanedExperiences,
        education: cleanedEducation,
        skills,
        certifications: [],
        additional: {
          languages: [],
          volunteerExperience: [],
          projects: [],
          publications: [],
          courses: [],
          awards: [],
          recommendations: [],
        },
      });

      onImported(profile);
    } catch (err) {
      if (err instanceof LinkedInApiClientError) {
        setError(err.message);
      } else {
        setError("Failed to import manual LinkedIn profile.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Full Name *
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Jane Doe"
            className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-text)] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Profile Headline
          </label>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="e.g. Senior Staff Software Engineer"
            className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-text)] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            LinkedIn Profile URL
          </label>
          <input
            type="url"
            value={profileUrl}
            onChange={(e) => setProfileUrl(e.target.value)}
            placeholder="https://www.linkedin.com/in/username"
            className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-text)] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Location
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. San Francisco, CA"
            className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-text)] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Current Position
          </label>
          <input
            type="text"
            value={currentPosition}
            onChange={(e) => setCurrentPosition(e.target.value)}
            placeholder="e.g. Principal Engineer"
            className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-text)] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Current Company
          </label>
          <input
            type="text"
            value={currentCompany}
            onChange={(e) => setCurrentCompany(e.target.value)}
            placeholder="e.g. Acme Corp"
            className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-text)] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
          About / Summary
        </label>
        <textarea
          rows={3}
          value={about}
          onChange={(e) => setAbout(e.target.value)}
          placeholder="Paste professional summary..."
          className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-text)] focus:outline-none"
        />
      </div>

      {/* Experience */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
            Experience
          </span>
          <button
            type="button"
            onClick={() =>
              setExperiences((prev) => [
                ...prev,
                {
                  jobTitle: "",
                  companyName: "",
                  startDate: "",
                  endDate: "",
                  isCurrent: false,
                  description: "",
                },
              ])
            }
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Role</span>
          </button>
        </div>

        {experiences.map((exp, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-2"
          >
            <input
              type="text"
              placeholder="Job Title"
              value={exp.jobTitle ?? ""}
              onChange={(e) =>
                setExperiences((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, jobTitle: e.target.value } : item,
                  ),
                )
              }
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
            />
            <input
              type="text"
              placeholder="Company Name"
              value={exp.companyName ?? ""}
              onChange={(e) =>
                setExperiences((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, companyName: e.target.value } : item,
                  ),
                )
              }
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
            />
            <input
              type="text"
              placeholder="Start Date (e.g. Jan 2022)"
              value={exp.startDate ?? ""}
              onChange={(e) =>
                setExperiences((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, startDate: e.target.value } : item,
                  ),
                )
              }
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="End Date (e.g. Dec 2024)"
                disabled={Boolean(exp.isCurrent)}
                value={exp.isCurrent ? "Present" : (exp.endDate ?? "")}
                onChange={(e) =>
                  setExperiences((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, endDate: e.target.value } : item,
                    ),
                  )
                }
                className="h-9 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] disabled:opacity-50"
              />
              {experiences.length > 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setExperiences((prev) => prev.filter((_, i) => i !== idx))
                  }
                  aria-label="Remove experience"
                  className="p-2 text-[var(--text-muted)] hover:text-red-600 dark:text-red-400 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      {/* Education */}
      <div className="space-y-3">
        <span className="block text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
          Education
        </span>
        {education.map((edu, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-3"
          >
            <input
              type="text"
              placeholder="Institution Name"
              value={edu.institutionName ?? ""}
              onChange={(e) =>
                setEducation((prev) =>
                  prev.map((item, i) =>
                    i === idx
                      ? { ...item, institutionName: e.target.value }
                      : item,
                  ),
                )
              }
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
            />
            <input
              type="text"
              placeholder="Degree (e.g. B.S.)"
              value={edu.degree ?? ""}
              onChange={(e) =>
                setEducation((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, degree: e.target.value } : item,
                  ),
                )
              }
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
            />
            <input
              type="text"
              placeholder="Field of Study"
              value={edu.fieldOfStudy ?? ""}
              onChange={(e) =>
                setEducation((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, fieldOfStudy: e.target.value } : item,
                  ),
                )
              }
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
            />
          </div>
        ))}
      </div>

      {/* Skills */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
          Skills (comma-separated)
        </label>
        <input
          type="text"
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          placeholder="TypeScript, System Design, Product Strategy"
          className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-text)] focus:outline-none"
        />
      </div>

      {/* Consent */}
      <label className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs leading-relaxed text-[var(--text-secondary)] cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[var(--bg-surface)] accent-[#3B82F6]"
        />
        <span>
          I confirm this profile information is user-provided and consent to
          formatting it in ProfileScope for review.
        </span>
      </label>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-mint)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:opacity-90 disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Importing...</span>
            </>
          ) : (
            <span>Import & Review Profile</span>
          )}
        </button>
      </div>
    </form>
  );
}
